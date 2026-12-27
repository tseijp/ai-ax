import core from '#server-r2-compiler.wasm'
import { createEngine } from '@ai-ax/share'

export interface Op {
        type: string
        [key: string]: any
}

const _KIND = { explain: 1, facts: 2, listing: 3, link: 4, normalize: 5 }

const _engine = createEngine(core)

export const { OPS, types, ...LIMITS }: Record<string, any> = _engine.ask(_KIND.facts, null)

export const listing = (): Record<string, any[][]> => _engine.ask(_KIND.listing, null)

export const explain = (bytes: Uint8Array): any[][] => _engine.ask(_KIND.explain, bytes)

export const normalize = (path: any): string => _engine.ask(_KIND.normalize, path)

export const compile = (op: Op): Uint8Array => _engine.compile(op)

export const link = (next: [op: Op, into: string]): Uint8Array => _engine.ask(_KIND.link, next)
