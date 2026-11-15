import type { ZodRawShape, ZodType } from 'zod'
import type * as Y from 'yjs'
export type Side = 'server' | 'client' | 'both'
export interface Obj {
        path: string
        size: number
        date: string
        kind?: string
        etag?: string
}
export interface ActionDef {
        name: string
        description: string
        side: Side
        input?: ZodRawShape
        run: (input: any) => Promise<any>
}
export interface Grant {
        sub: string
        path: string
}
export interface Peer {
        env: any
        sub: string
        path: string
}
export interface Saved extends Peer {
        room: string
        site: string
}
export type Own = (at: Peer) => Promise<string> | string
export interface Route {
        room?: string
        host?: string
        party?: string
        synced?: () => void
}
export interface Config {
        name?: string
        tree?: string
        own?: Own
        adapter?: (env: any) => any
        system?: string
        model?: string
        claude?: string
        maxTokens?: number
        maxTurns?: number
        binding?: string
        host?: string
        endpoint?: string
        relay?: string
        version?: string
        salt?: string
        maxAge?: number
        providers?: any[]
        domain?: (env: any) => string
        apiKey?: (env: any) => string
        secret?: (env: any) => string
        ui?: string[]
        history?: object
        login?: (c: any) => string
        open?: (c: any) => boolean | Promise<boolean>
        load?: (at: Saved) => Promise<any>
        save?: (at: Saved, buf: Uint8Array) => Promise<any>
}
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
        side: Side
        actions: Map<string, ActionDef>
        action: Define<T>
        client: Define<T>
        server: Define<T>
        describe(text: string): Ai<T>
        describe<U extends object>(text: string, fn: (ai: Ai<T>) => Ai<U>): Ai<T & U>
        abstract<N extends string>(name: N): Ai<T & Record<N, (input?: any) => any>>
        override(name: string, fn: (input: any, next: (input: any) => Promise<any>, ai: any) => any): Ai<T>
        data<V = any>(name?: string): Y.Map<V>
        open(doc?: Y.Doc, wrap?: (run: () => Promise<any>) => Promise<any>): Ai<T>
        call(name: string, input?: any): Promise<any>
        rows<V = any>(prefix: string): V[]
        scan<V = any>(prefix: string): V[]
        wipe(prefix: string): void
        tx(fn: () => void, origin?: any): void
        history(options?: object): Y.UndoManager
        snapshot(): Uint8Array
        restore(buf?: Uint8Array | null, keep?: string[]): void
}
