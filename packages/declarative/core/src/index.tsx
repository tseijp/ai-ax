import * as Y from 'yjs'
import { z } from 'zod'
import { encode, explain, extend, ins } from '@ai-ax/share'
import { compile, cost } from '@ai-ax/core-compiler'
import { createExecuter } from '@ai-ax/core-executer'
import { OP, OPS } from '@ai-ax/core-share'
import type { Code } from '@ai-ax/share'
import type { Layer } from '@ai-ax/core-share'

export type Handler = (payload: any, node: any) => any

export type Build = (q: any, $: any) => Code[]

export const side = typeof window === 'undefined' ? 'server' : 'client'

const _PARAM: any = new Proxy({}, { get: (_, name) => ({ $: String(name) }) })

const _BASE: Record<string, (...args: any[]) => any> = {
        say: (value: any) => ins(OP.say, value),
        set: (key: string, value: any) => ins(OP.set, [key, value]),
        del: (key: string) => ins(OP.del, key),
        wipe: (head: string) => ins(OP.wipe, head),
        unless: (count: number) => ins(OP.unless, null, 0, count),
        call: (name: string, input: any = {}) => ins(OP.dev, ['call', { name, input }]),
        get: (key: string) => ({ $get: key }),
        acc: (path = '') => ({ $acc: path }),
        mute: ([op, , p2, p3, p4, p5]: Code) => ins(op, p4, 1, p2, p3, p5),
        dump: (heads: string[]) => ins(OP.dump, heads),
        load: (text: any) => ins(OP.load, text),
}

const _QUERY: any = new Proxy(_BASE, { get: (base, name) => base[String(name)] ?? ((payload: any = null) => ins(OP.dev, [String(name), payload])) })

const _absolute = (codes: Code[]): Code[] => codes.map((code, at) => (code[0] === OP.unless ? ins(OP.unless, null, 0, at + 1 + code[2]) : code))

export const x = <S extends object = {}>(state: S = {} as S, config: Record<string, any> = {}): any => {
        const _handlers = new Map<string, Handler>()
        let _layer: Layer = { state, config, statements: {}, inputs: {}, sides: { call: 'both' } }
        let _texts: string[] = []
        let _node: any = null
        const _compile = (name: string, input: any = {}) => {
                const found = _layer.statements[name]
                const shape = _layer.inputs[name]
                if (!found) throw new Error(`unknown statement: ${name}`)
                return compile(found.code, shape ? z.object(shape).parse(input ?? {}) : input, _layer.sides)
        }
        const node = (input: { doc?: Y.Doc; side?: string; id?: string } = {}) => {
                const doc = input.doc ?? new Y.Doc()
                const executer = createExecuter({ doc, side: input.side ?? side, id: input.id ?? String(doc.clientID) })
                const call = (name: string, payload?: any) => Promise.resolve().then(() => executer.run(_compile(name, payload)))
                const attach = (name: string, handler: Handler) => executer.attach(name, (payload) => handler(payload, self))
                const self = { ...executer, doc, call, attach, side: input.side ?? side }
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
                device(name: string, where: string, handler?: Handler) {
                        _layer = extend(_layer, { sides: { [name]: where } })
                        if (handler) _handlers.set(name, handler)
                        return ai
                },
                prepare(name: string, text: string, ...rest: any[]) {
                        const build: Build = rest.find((part) => typeof part === 'function')
                        const shape = rest.find((part) => part && typeof part === 'object')
                        const code = encode(_absolute(build(_QUERY, _PARAM)))
                        _layer = extend(_layer, { statements: { [name]: { text: text === '' ? '' : [..._texts, text].join(' '), code } }, inputs: shape ? { [name]: shape } : {} })
                        return ai
                },
                tools: () => Object.keys(_layer.statements).filter((name) => _layer.statements[name].text !== '').map((name) => ({ name, description: _layer.statements[name].text, input: _layer.inputs[name] ?? {} })),
                open(input?: { doc?: Y.Doc; side?: string; id?: string }) {
                        _node ??= node(input)
                        return ai
                },
                compile: _compile,
                cost: (name: string, input: any = {}) => cost(_layer.statements[name].code, input, _layer.sides),
                explain: (bytes: Uint8Array) => explain(bytes, OPS),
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
