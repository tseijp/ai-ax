import { explain } from '@ai-ax/share'
import { compile, types } from '@ai-ax/server-ui-drive-compiler'
import { createExecuter } from '@ai-ax/server-ui-drive-executer'
import { OPS } from '@ai-ax/server-ui-drive-share'
import type { Input, Op } from '@ai-ax/server-ui-drive-share'

export const createDrive = (input: Input) => {
        const _executer = createExecuter(input)
        let _queue: Promise<any> = Promise.resolve()
        const _line = (job: () => Promise<any>) => {
                const done = _queue.then(job)
                _queue = done.catch(() => {})
                return done
        }
        return {
                types,
                compile,
                explain: (bytes: Uint8Array) => explain(bytes, OPS),
                stat: _executer.stat,
                debug: _executer.debug,
                trace: _executer.trace,
                execute: (bytes: Uint8Array) => _line(() => _executer.run(bytes)),
                run: (op: Op) => _line(() => _executer.run(compile(op, _executer.stat()))),
        }
}

export { FILES, MAX_PATH, OPS, memFiles, normalize, r2Files } from '@ai-ax/server-ui-drive-share'

export type { Body, Entry, Files, Input, Meta, Obj, Op, Stat } from '@ai-ax/server-ui-drive-share'
