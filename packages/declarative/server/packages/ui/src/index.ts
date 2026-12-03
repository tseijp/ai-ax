import { explain } from '@ai-ax/share'
import { compile, types } from '@ai-ax/server-ui-compiler'
import { createExecutor } from '@ai-ax/server-ui-executor'
import { OPS } from '@ai-ax/server-ui-share'
import type { Input, Op } from '@ai-ax/server-ui-share'

export const createUI = (input: Input) => {
        const _executor = createExecutor(input)
        return {
                types,
                compile,
                explain: (bytes: Uint8Array) => explain(bytes, OPS),
                snap: _executor.snap,
                debug: _executor.debug,
                trace: _executor.trace,
                execute: _executor.run,
                run: (op: Op) => Promise.resolve().then(() => _executor.run(compile(op, _executor.snap()))),
        }
}

export { OPS, ORIGIN, STYLE } from '@ai-ax/server-ui-share'

export type { Input, Landed, Op } from '@ai-ax/server-ui-share'
