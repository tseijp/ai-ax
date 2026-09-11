import * as Y from 'yjs'
import { actions, call, data, isBound, side } from './index/action'
import type { ZodRawShape, ZodType } from 'zod'
import type { Config, Side } from './types'
export type { ActionDef, Config, Cookie, Grant, Own, Peer, Saved, Side } from './types'
type AnyFn = (...args: any[]) => any
type Shape = ZodRawShape | ZodType
type Value<Z> = Z extends ZodType<infer O> ? O : any
type Opt<S> = { [K in keyof S]: undefined extends Value<S[K]> ? K : never }[keyof S]
type Input<S> = S extends ZodType<infer O> ? O : { [K in Exclude<keyof S, Opt<S>>]: Value<S[K]> } & { [K in Opt<S>]?: Value<S[K]> }
type Result<F> = F extends AnyFn ? (Awaited<ReturnType<F>> extends { default: infer D } ? (D extends AnyFn ? Awaited<ReturnType<D>> : Awaited<ReturnType<F>>) : Awaited<ReturnType<F>>) : never
type Part = string | Shape | AnyFn
type FnOf<A> = A extends readonly [infer H, ...infer R] ? (H extends AnyFn ? H : FnOf<R>) : never
type SchemaOf<A> = A extends readonly [infer H, ...infer R] ? (H extends AnyFn ? SchemaOf<R> : H extends string ? SchemaOf<R> : H) : unknown
type Tool<S, F> = unknown extends S ? (input?: any) => Promise<Result<F>> : (input: Input<S>) => Promise<Result<F>>
export interface Define<T extends object> {
        <N extends string, A extends readonly [Part, ...Part[]]>(name: N, ...parts: A): Ai<T & Record<N, Tool<SchemaOf<A>, FnOf<A>>>>
}
export type Ai<T extends object = {}> = T & {
        config: Config
        context: Record<string, any>
        side: Side
        action: Define<T>
        client: Define<T>
        server: Define<T>
        describe(text: string): Ai<T>
        describe<U extends object>(text: string, fn: (ai: Ai<T>) => Ai<U>): Ai<T & U>
        abstract<N extends string>(name: N, schema?: Shape): Ai<T & Record<N, (input?: any) => Promise<any>>>
        override(name: string, fn: (input: any, next: (input: any) => Promise<any>, ai: any) => any): Ai<T>
        use(context: object): Ai<T>
        data<V = any>(name?: string): Y.Map<V>
        rows<V = any>(prefix: string): V[]
        scan<V = any>(prefix: string): V[]
        wipe(prefix: string): void
        tx(fn: () => void, origin?: any): void
        history(options?: object): Y.UndoManager
        call(name: string, input?: any): Promise<any>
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
        const overrides = new Map<string, AnyFn>()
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
                override: (name: string, fn: AnyFn) => (overrides.set(name, fn), ai),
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
