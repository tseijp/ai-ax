import { LIMITS, OPS, compile, explain, listing, types } from '@ai-ax/server-ai-compiler'
import { createExecutor } from '@ai-ax/server-ai-executor'
import type { Op } from '@ai-ax/server-ai-compiler'
import type { Devices } from '@ai-ax/server-ai-executor'

export const { BETAS, CLAUDE_URL, MAX_TOKENS, MAX_TURNS, MODEL, PRAGMA, TIMEOUT } = LIMITS

const _HEADERS = { 'content-type': 'text/plain; charset=utf-8' }

export const createAI = () => {
        const _executor = createExecutor(CLAUDE_URL, BETAS)
        const run = async (op: Op, devices: Devices) => _executor.run(compile(op), devices)
        return {
                types: types as string[],
                compile,
                listing,
                explain,
                execute: _executor.run,
                debug: _executor.debug,
                trace: _executor.trace,
                run,
                stream(op: Op, devices: Devices) {
                        const { readable: _readable, writable: _writable } = new TransformStream()
                        const _writer = _writable.getWriter()
                        const _coder = new TextEncoder()
                        const _write = (text: string) => void _writer.write(_coder.encode(text)).catch(() => {})
                        run(op, { ...devices, write: _write })
                                .catch((error) => _write(`\n[error] ${error?.message ?? error}`))
                                .then(() => _writer.close())
                                .catch(() => {})
                        return new Response(_readable, { headers: _HEADERS })
                },
        }
}

export { OPS, listing }

export type { Op } from '@ai-ax/server-ai-compiler'

export type { Devices } from '@ai-ax/server-ai-executor'
