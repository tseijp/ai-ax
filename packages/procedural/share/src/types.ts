export type Json = number | string | boolean | null | Json[] | { [k: string]: Json }

export type Value = Json | Uint8Array | Value[] | { [k: string]: Value }

export type Code = [op: number, p1: number, p2: number, p3: number, p4: any, p5: number]

export interface Param {
        $: string
}

export const BINDING = 'v1'

export const ALIAS = 'main'

export const MCP_PATH = '/api/mcp'

export const LLM_PATH = '/api/llm'

export const STORAGE_PATH = '/api/storage'

export const TRASH = '.trash'

export const HIDDEN = '.ax'

export const TREE = 'tree'
