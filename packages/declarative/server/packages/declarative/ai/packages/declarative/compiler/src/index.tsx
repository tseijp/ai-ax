import core from '#server-ai-compiler.wasm'
import { createEngine } from '@ai-ax/share'

export interface Op {
        type: string
        [key: string]: any
}

const _KIND = { explain: 1, facts: 2, listing: 3 }

const _engine = createEngine(core)

export const { OPS, types, ...LIMITS }: Record<string, any> = _engine.ask(_KIND.facts, null)

export const listing = (): Record<string, any[][]> => _engine.ask(_KIND.listing, null)

export const explain = (bytes: Uint8Array): any[][] => _engine.ask(_KIND.explain, bytes)

export const compile = (op: Op): Uint8Array => _engine.compile(op)
