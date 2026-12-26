import core from '#hono-compiler.wasm'
import { createEngine } from '@ai-ax/share'

export interface Facts {
        method: string
        path: string
        raw: string
        isUpgrade: boolean
        endpoint: string
        binding: string
        hooks: [path: string, isOpen: boolean][]
        isOpen: boolean
        isOwned: boolean
}

const _KIND = { explain: 1, facts: 2 }

const _engine = createEngine(core)

export const { OPS, listing }: { OPS: string[]; listing: Record<string, any[][]> } = _engine.ask(_KIND.facts, null)

export const compile = (facts: Facts): Uint8Array => _engine.compile(facts)

export const plan = (facts: Facts): any[][] => _engine.ask(_KIND.explain, compile(facts))
