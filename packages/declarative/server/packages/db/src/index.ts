import { explain } from '@ai-ax/share'
import { compile, prepared, types } from '@ai-ax/server-db-compiler'
import { createExecuter } from '@ai-ax/server-db-executer'
import { OPS } from '@ai-ax/server-db-share'
import type { Input, Op } from '@ai-ax/server-db-share'

export const listing = (): Record<string, any[][]> => Object.fromEntries(Object.keys(prepared).map((type) => [type, explain(prepared[type], OPS)]))

export const createDb = (input: Input) => {
        const _executer = createExecuter(input)
        let _queue: Promise<any> = Promise.resolve()
        const _line = (job: () => Promise<any>) => {
                const done = _queue.then(job)
                _queue = done.catch(() => {})
                return done
        }
        const _step = async (op: Op): Promise<any> => {
                const out = await _executer.run(compile(op))
                for (const echo of _executer.echo()) await _step(echo)
                return out
        }
        return {
                types,
                prepared,
                compile,
                listing,
                explain: (bytes: Uint8Array) => explain(bytes, OPS),
                stat: _executer.stat,
                debug: _executer.debug,
                trace: _executer.trace,
                execute: (bytes: Uint8Array) => _line(() => _executer.run(bytes)),
                run: (op: Op) => _line(() => _step(op)),
        }
}

export { BUDGET, CHUNK, HEAD, LIMIT, OPS, PAGE, ROWS, SWAP, memStore, r2Assets, r2Store } from '@ai-ax/server-db-share'

export type { Input, Op, Part, Stat, Store } from '@ai-ax/server-db-share'
