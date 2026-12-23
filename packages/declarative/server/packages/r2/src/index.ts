import { LIMITS, OPS, compile, createExecutor, explain, listing, normalize, types } from '@ai-ax/server-r2-executor'
import type { Input, Op } from '@ai-ax/server-r2-share'

export const createR2 = (input: Input) => {
        const _executor = createExecutor(input)
        const _compile = (op: Op) => compile({ ...op, quota: input.quota })
        return {
                types: types as string[],
                compile: _compile,
                listing,
                explain,
                debug: _executor.debug,
                trace: _executor.trace,
                execute: _executor.run,
                run: async (op: Op) => _executor.run(_compile({ ...op, seed: op.seed ?? crypto.randomUUID() })),
        }
}

export const { FILES, MAX_HITS, MAX_PATH, MAX_READ, MAX_SCAN, MAX_WRITE } = LIMITS

export { OPS, listing, normalize }

export { memFiles, r2Files } from '@ai-ax/server-r2-share'

export type { Body, Entry, Files, Input, Meta, Obj, Op } from '@ai-ax/server-r2-share'
