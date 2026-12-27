import core from '#server-db-compiler.wasm'
import { createEngine } from '@ai-ax/share'

export interface Op {
        type: string
        [key: string]: any
}

const _KIND = { explain: 1, ops: 2, listing: 3, link: 4 }

const _engine = createEngine(core)

export const OPS: string[] = _engine.ask(_KIND.ops, null)

export const listing = (): Record<string, any[][]> => _engine.ask(_KIND.listing, null)

export const explain = (bytes: Uint8Array): any[][] => _engine.ask(_KIND.explain, bytes)

export const compile = (request: Uint8Array): Uint8Array => _engine.compile(request)

export const link = (request: Uint8Array): Uint8Array => _engine.ask(_KIND.link, request)
