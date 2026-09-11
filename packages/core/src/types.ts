import type { ZodRawShape } from 'zod'
export type Side = 'server' | 'client' | 'both'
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
}
export type Own = (at: Peer) => Promise<string> | string
export interface Cookie {
        apex: string
        services: string[]
}
export interface Config {
        name?: string
        tree?: string
        own?: Own
        adapter?: (env: any) => any
        lobby?: string
        alias?: string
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
        cookie?: Cookie
        providers?: any[]
        keys?: string[]
        load?: (at: Saved) => Promise<any>
        save?: (at: Saved, buf: Uint8Array) => Promise<any>
}
