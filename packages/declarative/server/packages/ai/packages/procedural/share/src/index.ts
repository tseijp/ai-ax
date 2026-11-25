export const OPS = ['mint', 'post', 'load', 'bound', 'spawn', 'unless', 'if', 'jump', 'say', 'fail']

export const OP: Record<string, number> = Object.fromEntries(OPS.map((name, at) => [name, at]))

export const CLAUDE_URL = 'https://api.anthropic.com/v1/messages'

export const MODEL = 'claude-opus-5-5'

export const MAX_TOKENS = 64000

export const MAX_TURNS = 8

export const TIMEOUT = 10000

export const BETAS = 'mcp-client-2025-11-20,server-side-fallback-2026-07-01'

export const PRAGMA = '// ai-ax:'

export interface Op {
        type: string
        [key: string]: any
}

export interface Devices {
        key: string
        api?: string
        mint?: (path: string) => Promise<string>
        read?: (path: string) => Promise<string | null>
        write?: (text: string) => void
        loader?: any
        host?: any
}
