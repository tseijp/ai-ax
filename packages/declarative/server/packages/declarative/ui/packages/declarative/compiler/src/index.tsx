import core from '#server-ui-compiler.wasm'
import { createEngine } from '@ai-ax/share'
import type { Tree } from '@ai-ax/share'

export interface Op {
        type: string
        [key: string]: any
}

const _KIND = { sync: 1, explain: 2, facts: 3 }

export const createCompiler = () => {
        const _engine = createEngine(core)
        return {
                compile: (op: Op, tree?: Tree) => _engine.compile([op, tree ?? null]),
                sync: (changes: [string, any][]) => _engine.ask(_KIND.sync, changes),
                explain: (bytes: Uint8Array): any[][] => _engine.ask(_KIND.explain, bytes),
        }
}

export const [OPS, types]: string[][] = createEngine(core).ask(_KIND.facts, null)
