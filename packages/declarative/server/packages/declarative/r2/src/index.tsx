import { LIMITS, OPS, compile, explain, link, listing, normalize, types } from '@ai-ax/server-r2-compiler'
import { createExecutor } from '@ai-ax/server-r2-executor'
import type { Op } from '@ai-ax/server-r2-compiler'
import type { Input } from '@ai-ax/server-r2-executor'

export const createR2 = (input: Input) => {
        const _executor = createExecutor(input)
        const _compile = (op: Op) => compile({ ...op, quota: input.quota })
        const _execute = async (bytes: Uint8Array, held: number | null = null): Promise<any> => {
                const { next: _next, lane: _lane, value: _value } = await _executor.run(bytes, held)
                return _next ? _execute(link(_next), _lane) : _value
        }
        return {
                types: types as string[],
                compile: _compile,
                listing,
                explain,
                debug: _executor.debug,
                trace: _executor.trace,
                execute: (bytes: Uint8Array) => _execute(bytes),
                run: async (op: Op) => _execute(_compile({ ...op, seed: op.seed ?? crypto.randomUUID() })),
        }
}

export const { FILES, MAX_HITS, MAX_PATH, MAX_READ, MAX_SCAN, MAX_WRITE } = LIMITS

export { OPS, listing, normalize }

export { memFiles, r2Files } from './files.ts'

export { serve } from './serve.ts'

export type { Op } from '@ai-ax/server-r2-compiler'

export type { Body, Entry, Files, Input, Meta, Obj } from '@ai-ax/server-r2-executor'
