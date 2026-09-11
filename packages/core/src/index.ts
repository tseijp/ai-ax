import * as Y from 'yjs'
import type { ActionDef, Ai, Config, Side } from './types'
export type { ActionDef, Ai, Config, Cookie, Define, Grant, Own, Peer, Saved, Side } from './types'
export type Call = (name: string, input: any) => Promise<any>
export const actions = new Map<string, ActionDef>()
export const side: Side = typeof window === 'undefined' ? 'server' : 'client'
let invoke: Call
let active: Y.Doc | undefined
export const bind = (doc: Y.Doc): Y.Doc => (active = doc)
export const isBound = (): boolean => !!active
export const data = <T = any>(name = 'tree'): Y.Map<T> => active!.getMap<T>(name)
export const call: Call = (name, input) => invoke(name, input)
export const init = (doc: Y.Doc, wrap: (run: () => Promise<any>) => Promise<any> = (run) => run()): Call => {
        bind(doc)
        const reqs = doc.getMap<any>('act-req')
        const ress = doc.getMap<any>('act-res')
        const waiters = new Map<string, (value: any) => void>()
        const respond = async (id: string) => {
                const req = reqs.get(id)
                const def = actions.get(req?.name)
                if (!def || def.side !== side) return
                reqs.delete(id)
                ress.set(id, { value: await wrap(() => (bind(doc), def.run(req.input))) })
        }
        const resolve = (id: string) => {
                const waiter = waiters.get(id)
                if (!waiter || !ress.has(id)) return
                waiters.delete(id)
                waiter(ress.get(id).value)
                ress.delete(id)
        }
        reqs.observe((e) => e.keysChanged.forEach(respond))
        ress.observe((e) => e.keysChanged.forEach(resolve))
        invoke = (name, input) => {
                const def = actions.get(name)!
                if (def.side === side || def.side === 'both') return (bind(doc), def.run(input))
                return new Promise((res) => {
                        const id = crypto.randomUUID()
                        waiters.set(id, res)
                        reqs.set(id, { name, input })
                })
        }
        return invoke
}
const registry: { ai: any } = { ai: null }
export const current = (): any => registry.ai
const managers = new WeakMap<object, Y.UndoManager>()
const manager = (options?: object): Y.UndoManager => {
        const map = data()
        if (!managers.has(map)) managers.set(map, new Y.UndoManager(map, options as any))
        return managers.get(map)!
}
const isZod = (schema: any) => !!schema && typeof schema.parse === 'function'
const shaped = (schema: any) => (isZod(schema) ? { value: schema } : schema)
const unwrap = (schema: any, input: any) => (isZod(schema) && input && typeof input === 'object' && 'value' in input ? input.value : input)
export function x<P extends object>(params: P, config?: Config): Ai<P>
export function x<P extends object = {}>(params?: Partial<P>, config?: Config): Ai<P>
export function x(params: any = {}, config: Config = {}): any {
        const context: Record<string, any> = {}
        const overrides = new Map<string, (...args: any[]) => any>()
        const abstracts = new Set<string>()
        let prefix: string[] = []
        const chain = (name: string, base: (input: any) => Promise<any>) => (input: any) => {
                const over = overrides.get(name)
                if (!over) return base(input)
                return over(input, base, ai)
        }
        const define =
                (at: Side) =>
                (name: string, ...rest: any[]) => {
                        const desc = rest.find((part) => typeof part === 'string') ?? ''
                        const fn = rest.find((part) => typeof part === 'function')
                        const schema = rest.find((part) => part && typeof part === 'object')
                        const base = async (input: any) => {
                                const raw = unwrap(schema, input)
                                const loaded = await fn(raw, ai)
                                if (typeof loaded === 'function') return loaded(raw, ai)
                                if (loaded && loaded.default) return loaded.default(raw, ai)
                                return loaded
                        }
                        const description = [...prefix, desc].filter(Boolean).join(' ')
                        actions.set(name, { name, description, side: at, input: shaped(schema), run: chain(name, base) })
                        return ai
                }
        const missing = (name: string) => () => Promise.reject(new Error(`not implemented: ${name}`))
        const target: any = {
                config,
                context,
                side,
                action: define('both'),
                client: define('client'),
                server: define('server'),
                describe(text: string, fn?: (a: any) => any) {
                        if (!fn) return ai
                        prefix = [...prefix, text]
                        fn(ai)
                        prefix = prefix.slice(0, -1)
                        return ai
                },
                abstract: (name: string) => (abstracts.add(name), ai),
                override: (name: string, fn: (...args: any[]) => any) => (overrides.set(name, fn), ai),
                use: (next: object) => (Object.assign(context, next), ai),
                data: (name?: string) => data(name),
                rows(prefix: string) {
                        const out: any[] = []
                        data().forEach((v, k) => k.startsWith(prefix) && !k.slice(prefix.length).includes('/') && out.push(v))
                        return out.sort((a, b) => (a?.pos ?? 0) - (b?.pos ?? 0))
                },
                scan(prefix: string) {
                        const out: any[] = []
                        data().forEach((v, k) => k.startsWith(prefix) && out.push(v))
                        return out
                },
                wipe(prefix: string) {
                        const keys: string[] = []
                        data().forEach((_, k) => k.startsWith(prefix) && keys.push(k))
                        keys.forEach((k) => data().delete(k))
                },
                tx: (fn: () => void, origin?: any) => data().doc!.transact(fn, origin),
                history: (options?: object) => manager(options),
                call: (name: string, input?: any) => call(name, input),
        }
        const dump = async () => {
                const out: Record<string, any> = {}
                data().forEach((v, k) => (out[k] = v))
                return out
        }
        actions.set('get_tree', { name: 'get_tree', description: config.tree ?? '共有 tree の全 key/value を dump して画面の現在状態を観測する。操作前の観測用', side: 'both', run: chain('get_tree', dump) })
        const ai: any = new Proxy(target, {
                get(t, k) {
                        if (typeof k !== 'string' || k in t) return t[k]
                        if (actions.has(k)) return (input?: any) => call(k, input)
                        if (abstracts.has(k)) return chain(k, missing(k))
                        if (k in context) return context[k]
                        if (k === 'then' || k === 'toJSON') return undefined
                        if (!isBound()) return (params as any)[k]
                        return data().get(k) ?? (params as any)[k]
                },
                set(t, k, v) {
                        if (typeof k !== 'string' || k in t) return ((t[k] = v), true)
                        if (k in context) return ((context[k] = v), true)
                        if (!isBound()) return (((params as any)[k] = v), true)
                        return (data().set(k, v), true)
                },
        })
        registry.ai = ai
        return ai
}
