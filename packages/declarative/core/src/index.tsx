import * as Y from 'yjs'
import { z } from 'zod'
import { SLOT, acc, bind, explain, extend, ins, into, label, mute, reg, to } from '@ai-ax/share'
import { compile, cost } from '@ai-ax/core-compiler'
import { createExecutor } from '@ai-ax/core-executor'
import { OP, OPS } from '@ai-ax/core-share'
import type { Item } from '@ai-ax/share'
import type { Layer } from '@ai-ax/core-share'

export type Handler = (payload: any, node: any) => any

export type Build = (q: any, $: any) => Item[]

export type Programs = Record<string, Record<string, any[][]>>

export const side = typeof window === 'undefined' ? 'server' : 'client'

const _BASE: Record<string, (...args: any[]) => any> = {
        say: (value: any) => ins(OP.say, value),
        set: (key: any, value: any) => ins(OP.set, [key, value]),
        del: (key: any) => ins(OP.del, key),
        wipe: (head: any) => ins(OP.wipe, head),
        dump: (heads: string[]) => ins(OP.dump, heads),
        load: (text: any) => ins(OP.load, text),
        call: (name: string, input: any = {}) => ins(OP.dev, ['call', { name, input }]),
        get: (key: string) => ({ $get: key }),
        acc,
        reg,
        into,
        label,
        mute,
        unless: (name: string) => to(ins(OP.unless), name),
        when: (cond: any[], name: string) => to(ins(OP.if, cond), name),
        jump: (name: string) => to(ins(OP.jump), name),
}

const _QUERY: any = new Proxy(_BASE, { get: (base, name) => base[String(name)] ?? ((payload: any = null) => ins(OP.dev, [String(name), payload])) })

const _vars = (input: any): Record<string, any> => (input && typeof input === 'object' && !Array.isArray(input) ? input : {})

const _listed = (code: Uint8Array, programs: Programs) => explain(code, OPS).map((row) => (row[1] === 'dev' && programs[row[5]?.[0]]?.[row[5]?.[1]?.type] ? [...row, programs[row[5][0]][row[5][1].type]] : row))

export const x = <S extends object = {}>(state: S = {} as S, config: Record<string, any> = {}): any => {
        const _handlers = new Map<string, Handler>()
        let _layer: Layer = { state, config, statements: {}, inputs: {}, sides: { call: 'both' } }
        let _texts: string[] = []
        let _node: any = null
        const _bound = (name: string, input: any = {}) => {
                const found = _layer.statements[name]
                const shape = _layer.inputs[name]
                if (!found) throw new Error(`unknown statement: ${name}`)
                return bind(found.code, shape ? z.object(shape).parse(input ?? {}) : _vars(input))
        }
        const node = (input: { doc?: Y.Doc; side?: string; id?: string } = {}) => {
                const doc = input.doc ?? new Y.Doc()
                const executor = createExecutor({ doc, side: input.side ?? side, id: input.id ?? String(doc.clientID) })
                const call = (name: string, payload?: any) => Promise.resolve().then(() => executor.run(_bound(name, payload)))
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
                        const code = compile(build(_QUERY, SLOT), _layer.sides)
                        _layer = extend(_layer, { statements: { [name]: { text: text === '' ? '' : [..._texts, text].join(' '), code } }, inputs: shape ? { [name]: shape } : {} })
                        return ai
                },
                tools: () => Object.keys(_layer.statements).filter((name) => _layer.statements[name].text !== '').map((name) => ({ name, description: _layer.statements[name].text, input: _layer.inputs[name] ?? {} })),
                open(input?: { doc?: Y.Doc; side?: string; id?: string }) {
                        _node ??= node(input)
                        return ai
                },
                compile: _bound,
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

export { extend } from '@ai-ax/share'

export type { Layer, Statement } from '@ai-ax/core-share'
