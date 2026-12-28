import { LIMITS, OPS, compile, explain, link, listing, normalize, types } from '@ai-ax/server-r2-compiler'
import { createExecutor } from '@ai-ax/server-r2-executor'
import type { Op } from '@ai-ax/server-r2-compiler'
import type { Input } from '@ai-ax/server-r2-executor'

const _SYNC = compile({ type: 'sync' })

export const createR2 = (input: Input) => {
        const _executor = createExecutor(input)
        const _execute = async (bytes: Uint8Array, held: number | null = null): Promise<any> => {
                const { next: _next, lane: _lane, value: _value, lost: _lost } = await _executor.run(bytes, held)
                if (_lost) return _executor.run(_SYNC).then(() => Promise.reject(_lost))
                return _next ? _execute(link(_next), _lane) : _value
        }
        return {
                types: types as string[],
                compile,
                listing,
                explain,
                debug: _executor.debug,
                trace: _executor.trace,
                execute: (bytes: Uint8Array) => _execute(bytes),
                run: async (op: Op) => _execute(compile(op)),
        }
}

export const { FILES, MAX_HITS, MAX_PATH, MAX_READ, MAX_SCAN, MAX_WRITE } = LIMITS

export { OPS, listing, normalize }

export { r2Assets } from './assets.ts'

export { r2Files } from './files.ts'

export { serve } from './serve.ts'

export { r2Site } from './site.ts'

export type { Op } from '@ai-ax/server-r2-compiler'

export type { Body, Entry, Files, Input, Meta, Obj } from '@ai-ax/server-r2-executor'
