import * as Y from 'yjs'
import { QUERY, SLOT, bind, check, compile, cost, explain, shapeOf } from '@ai-ax/core-compiler'
import { createExecutor, newest } from '@ai-ax/core-executor'
import type { Item, Layer } from '@ai-ax/core-compiler'

export type Handler = (payload: any, node: any, turn: number, from: string) => any

export type Build = (q: any, $: any) => Item[]

export type Programs = Record<string, Record<string, any[][]>>

export const side = typeof window === 'undefined' ? 'server' : 'client'

const _NONE = {}

const _vars = (input: any): Record<string, any> => (input && typeof input === 'object' && !Array.isArray(input) ? input : {})

const _listed = (code: Uint8Array, programs: Programs) => explain(code).map((row) => (row[1] === 'dev' && programs[row[5]?.[0]]?.[row[5]?.[1]?.type] ? [...row, programs[row[5][0]][row[5][1].type]] : row))

const _isRecord = (value: any) => !!value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype

const _merge = (base: any, part: any): any => {
        if (part === undefined) return base
        if (Array.isArray(base) && Array.isArray(part)) return [...base, ...part.filter((item) => !base.includes(item))]
        if (!_isRecord(base) || !_isRecord(part)) return part
        const keys = [...new Set([...Object.keys(base), ...Object.keys(part)])]
        return Object.fromEntries(keys.map((key) => [key, _merge(base[key], part[key])]))
}

export const extend = <T,>(base: T, ...parts: any[]): T => parts.reduce(_merge, base)

export const x = <S extends object = {}>(state: S = {} as S, config: Record<string, any> = {}): any => {
        const _handlers = new Map<string, Handler>()
        let _layer: Layer = { state, config, statements: {}, inputs: {}, sides: { call: 'both' } }
        let _texts: string[] = []
        let _node: any = null
        const _found = (name: string, input: any): [Uint8Array, Record<string, any>] => {
                const found = _layer.statements[name]
                const shape = _layer.inputs[name]
                if (!found) throw new Error(`unknown statement: ${name}`)
                return [found.code, shape ? check(name, shape, input) : _vars(input)]
        }
        const node = (input: { doc?: Y.Doc; side?: string; id?: string; isAlone?: () => boolean } = {}) => {
                const doc = input.doc ?? new Y.Doc()
                doc.clientID = newest()
                const executor = createExecutor({ doc, side: input.side ?? side, id: input.id ?? String(doc.clientID), isAlone: input.isAlone })
                const call = (name: string, payload?: any, from?: string) => Promise.resolve().then(() => executor.run(..._found(name, payload), from))
                const attach = (name: string, handler: Handler) => executor.attach(name, (payload, turn, from) => handler(payload, self, turn, from))
                const self = { ...executor, doc, call, attach, side: input.side ?? side }
                _handlers.forEach((handler, name) => attach(name, handler))
                attach('call', ({ name, input: payload }, _, __, from) => call(name, payload, from))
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
                        _layer.statements[name] = { text: text === '' ? '' : [..._texts, text].filter(Boolean).join(' '), code: compile(build(QUERY, SLOT), _layer.sides) }
                        if (text !== '') _texts = _texts.map(() => '')
                        if (shape || text !== '') _layer.inputs[name] = shape ?? _NONE
                        return ai
                },
                tools: () => Object.keys(_layer.statements).filter((name) => _layer.statements[name].text !== '').map((name) => ({ name, description: _layer.statements[name].text, input: shapeOf(_layer.inputs[name] ?? _NONE) })),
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

export type { Layer, Statement } from '@ai-ax/core-compiler'
