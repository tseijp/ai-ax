import { explain } from '@ai-ax/share'
import { compile, prepared, types } from '@ai-ax/server-ui-drive-compiler'
import { createExecutor } from '@ai-ax/server-ui-drive-executor'
import { OPS } from '@ai-ax/server-ui-drive-share'
import type { Input, Op } from '@ai-ax/server-ui-drive-share'

export const listing = (): Record<string, any[][]> => Object.fromEntries(Object.keys(prepared).map((type) => [type, explain(prepared[type], OPS)]))

export const createDrive = (input: Input) => {
        const _executor = createExecutor(input)
        let _queue: Promise<any> = Promise.resolve()
        const _line = (job: () => Promise<any>) => {
                const done = _queue.then(job)
                _queue = done.catch(() => {})
                return done
        }
        const _step = async (op: Op): Promise<any> => {
                const out = await _executor.run(compile({ ...op, seed: op.seed ?? crypto.randomUUID() }))
                return out?.replay ? _step({ ...out.replay, into: out.into, isFresh: false }) : out
        }
        return {
                types,
                prepared,
                compile,
                listing,
                explain: (bytes: Uint8Array) => explain(bytes, OPS),
                debug: _executor.debug,
                trace: _executor.trace,
                execute: (bytes: Uint8Array) => _line(() => _executor.run(bytes)),
                run: (op: Op) => _line(() => _step(op)),
        }
}

export { FILES, MAX_HITS, MAX_PATH, MAX_READ, MAX_SCAN, MAX_WRITE, OPS, memFiles, normalize, r2Files } from '@ai-ax/server-ui-drive-share'

export type { Body, Entry, Files, Input, Meta, Obj, Op } from '@ai-ax/server-ui-drive-share'
