import { OPS, compile, explain, link } from '@ai-ax/server-db-compiler'
import { createExecutor } from '@ai-ax/server-db-executor'
import type { Op } from '@ai-ax/server-db-compiler'
import type { Input } from '@ai-ax/server-db-executor'

const _LINKS = { compile, link }

export const createDB = (input: Input) => {
        const _executor = createExecutor(input)
        let _queue: Promise<any> = Promise.resolve()
        const _line = (job: () => Promise<any>) => {
                const _done = _queue.then(job)
                _queue = _done.catch(() => {})
                return _done
        }
        const _linked = async (ran: ReturnType<typeof _executor.load>): Promise<any> => {
                const { kind: _kind, request: _request, value: _value } = await ran
                return _kind ? _linked(_executor.load(_LINKS[_kind](_request!))) : _value
        }
        return {
                types: OPS,
                compile: (op: Op) => compile(_executor.request(op)),
                explain,
                stat: _executor.stat,
                moves: _executor.moves,
                debug: _executor.debug,
                trace: _executor.trace,
                execute: (bytes: Uint8Array) => _line(() => _linked(_executor.run(bytes))),
                run: (op: Op) => _line(() => _linked(_executor.start(op))),
        }
}

export { OPS, listing } from '@ai-ax/server-db-compiler'

export { r2Assets, r2Inbox } from './inbox.ts'

export { isImage, memStore, r2Store, roomJournal } from './store.ts'
