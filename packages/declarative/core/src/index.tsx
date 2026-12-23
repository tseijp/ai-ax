import * as Y from 'yjs'
import { z } from 'zod'
import { SLOT } from '@ai-ax/share'
import { bind, compile, cost, createExecutor, explain } from '@ai-ax/core-executor'
import { extend } from './extend.ts'
import type { Item, Layer } from '@ai-ax/core-share'

export type Handler = (payload: any, node: any) => any

export type Build = (q: any, $: any) => Item[]

export type Programs = Record<string, Record<string, any[][]>>

export const side = typeof window === 'undefined' ? 'server' : 'client'

const _MUTE = 255

const _BASE: Record<string, (...args: any[]) => any> = {
        say: (value: any) => ['say', value],
        set: (key: any, value: any) => ['set', [key, value]],
        del: (key: any) => ['del', key],
        wipe: (head: any) => ['wipe', head],
        dump: (heads: string[]) => ['dump', heads],
        load: (text: any) => ['load', text],
        call: (name: string, input: any = {}) => ['dev', ['call', { name, input }]],
        get: (key: any) => ({ $get: key }),
        acc: (path: any = '') => ({ $acc: path }),
        reg: (path: any) => ({ $reg: path }),
        into: ([name, args]: Item, to: number): Item => [name, args, to],
        mute: ([name, args]: Item): Item => [name, args, _MUTE],
        label: (name: string) => ['label', name],
        unless: (name: string) => ['unless', null, 0, name],
        when: (cond: any[], name: string) => ['if', cond, 0, name],
        jump: (name: string) => ['jump', null, 0, name],
}

const _QUERY: any = new Proxy(_BASE, { get: (base, name) => base[String(name)] ?? ((payload: any = null) => ['dev', [String(name), payload]]) })

const _SHAPES = new WeakMap<object, z.ZodObject>()

const _shapeOf = (shape: any) => {
        const found = _SHAPES.get(shape) ?? z.object(shape)
        _SHAPES.set(shape, found)
        return found
}

const _vars = (input: any): Record<string, any> => (input && typeof input === 'object' && !Array.isArray(input) ? input : {})

const _listed = (code: Uint8Array, programs: Programs) => explain(code).map((row) => (row[1] === 'dev' && programs[row[5]?.[0]]?.[row[5]?.[1]?.type] ? [...row, programs[row[5][0]][row[5][1].type]] : row))

export const x = <S extends object = {}>(state: S = {} as S, config: Record<string, any> = {}): any => {
        const _handlers = new Map<string, Handler>()
        let _layer: Layer = { state, config, statements: {}, inputs: {}, sides: { call: 'both' } }
        let _texts: string[] = []
        let _node: any = null
        const _found = (name: string, input: any): [Uint8Array, Record<string, any>] => {
                const found = _layer.statements[name]
                const shape = _layer.inputs[name]
                if (!found) throw new Error(`unknown statement: ${name}`)
                return [found.code, shape ? _shapeOf(shape).parse(input ?? {}) : _vars(input)]
        }
        const node = (input: { doc?: Y.Doc; side?: string; id?: string; isAlone?: () => boolean } = {}) => {
                const doc = input.doc ?? new Y.Doc()
                const executor = createExecutor({ doc, side: input.side ?? side, id: input.id ?? String(doc.clientID), isAlone: input.isAlone })
                const call = (name: string, payload?: any) => Promise.resolve().then(() => executor.run(..._found(name, payload)))
                const attach = (name: string, handler: Handler) => executor.attach(name, (payload) => handler(payload, self))
                const self = { ...executor, doc, call, attach, side: input.side ?? side }
                _handlers.forEach((handler, name) => attach(name, handler))
                attach('call', ({ name, input: payload }) => call(name, payload))
                return self
        }
        const _open = () => (_node ??= node())
        const target: Record<string, any> = {
                node,
                layer: () => _layer,
                settings: {} as Record<string, any>,
                handlers: () => _handlers,
                extend(...others: any[]) {
                        _layer = extend(_layer, ...others.map((other) => other.layer()))
                        others.forEach((other) => other.handlers().forEach((handler: Handler, name: string) => _handlers.set(name, handler)))
                        return ai
                },
                describe(text: string, scope?: (ai: any) => any) {
                        _texts = [..._texts, text]
                        scope?.(ai)
                        if (scope) _texts = _texts.slice(0, -1)
                        return ai
                },
                machine(name: string, where: string, handler?: Handler) {
                        _layer = extend(_layer, { sides: { [name]: where } })
                        if (handler) _handlers.set(name, handler)
                        return ai
                },
                device: (name: string, where: string, handler?: Handler) => target.machine(name, where, handler),
                prepare(name: string, text: string, ...rest: any[]) {
                        const build: Build = rest.find((part) => typeof part === 'function')
                        const shape = rest.find((part) => part && typeof part === 'object')
                        _layer.statements[name] = { text: text === '' ? '' : [..._texts, text].join(' '), code: compile(build(_QUERY, SLOT), _layer.sides) }
                        if (shape) _layer.inputs[name] = shape
                        return ai
                },
                tools: () => Object.keys(_layer.statements).filter((name) => _layer.statements[name].text !== '').map((name) => ({ name, description: _layer.statements[name].text, input: _layer.inputs[name] ?? {} })),
                open(input?: { doc?: Y.Doc; side?: string; id?: string }) {
                        _node ??= node(input)
                        return ai
                },
                compile: (name: string, input?: any) => bind(..._found(name, input)),
                cost: (name: string) => cost(_layer.statements[name].code),
                explain(name?: string | Uint8Array, programs: Programs = {}) {
                        if (name instanceof Uint8Array) return _listed(name, programs)
                        if (typeof name === 'string') return _listed(_layer.statements[name].code, programs)
                        return Object.fromEntries(Object.keys(_layer.statements).map((found) => [found, _listed(_layer.statements[found].code, programs)]))
                },
                execute: (bytes: Uint8Array) => _open().run(bytes),
                call: (name: string, input?: any) => _open().call(name, input),
                attach: (name: string, handler: Handler) => (_handlers.set(name, handler), _node?.attach(name, handler), ai),
                data: () => _open().doc,
                get: (key: string) => _open().get(key) ?? (_layer.state as any)[key],
                set: (key: string, value: any) => _open().set(key, value),
                snap: () => ({ ..._layer.state, ..._open().snap() }),
                subscribe: (fan: () => void) => _open().subscribe(fan),
        }
        const ai: any = new Proxy(target, {
                get(found, key) {
                        if (typeof key !== 'string' || key in found) return found[key as string]
                        if (key === 'then' || key === 'toJSON') return undefined
                        if (_layer.statements[key]) return (input?: any) => target.call(key, input)
                        return found.get(key)
                },
                set(found, key, value) {
                        if (typeof key !== 'string' || key in found) return ((found[key as string] = value), true)
                        return (found.set(key, value), true)
                },
        })
        return ai
}

export { extend } from './extend.ts'

export type { Layer, Statement } from '@ai-ax/core-share'
