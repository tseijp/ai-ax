import type { ZodRawShape } from 'zod'
export type Side = 'server' | 'client' | 'both'
export interface ActMeta {
        name: string
        description: string
        input?: ZodRawShape
}
export interface ActionDef extends ActMeta {
        side: Side
        run: (input: any) => Promise<any>
}
export interface Grant {
        sub: string
        path: string
}
export type Own = (env: any, sub: string, path: string) => Promise<string> | string
export interface Cookie {
        apex: string
        services: string[]
}
export interface AxConfig {
        name: string
        own: Own
        database?: (env: any) => any
        lobby?: string
        alias?: string
        system?: string
        model?: string
        claude?: string
        maxTokens?: number
        maxTurns?: number
        binding?: string
        endpoint?: string
        version?: string
        salt?: string
        maxAge?: number
        cookie?: Cookie
        providers?: any[]
}
