import { OPS, createExecutor } from '@ai-ax/server-db-executor'
import type { Input, Op } from '@ai-ax/server-db-share'

export const createDB = (input: Input) => {
        const _executor = createExecutor(input)
        let _queue: Promise<any> = Promise.resolve()
        const _line = (job: () => Promise<any>) => {
                const done = _queue.then(job)
                _queue = done.catch(() => {})
                return done
        }
        return {
                types: OPS,
                compile: _executor.compile,
                explain: _executor.explain,
                stat: _executor.stat,
                debug: _executor.debug,
                trace: _executor.trace,
                execute: (bytes: Uint8Array) => _line(() => _executor.run(bytes)),
                run: (op: Op) => _line(() => _executor.start(op)),
        }
}

export { OPS, listing } from '@ai-ax/server-db-executor'

export { BUDGET, CHUNK, HEAD, LIMIT, PAGE, ROWS, SWAP, memStore, r2Assets, r2Inbox, r2Store } from '@ai-ax/server-db-share'
