import { LIMITS, OPS, compile, createExecutor, explain, listing, types } from '@ai-ax/server-ai-executor'
import type { Devices, Op } from '@ai-ax/server-ai-share'

const _HEADERS = { 'content-type': 'text/plain; charset=utf-8' }

export const createAI = () => {
        const _executor = createExecutor()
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
                        const { readable, writable } = new TransformStream()
                        const writer = writable.getWriter()
                        const coder = new TextEncoder()
                        const write = (text: string) => void writer.write(coder.encode(text)).catch(() => {})
                        run(op, { ...devices, write })
                                .catch((error) => write(`\n[error] ${error?.message ?? error}`))
                                .then(() => writer.close())
                                .catch(() => {})
                        return new Response(readable, { headers: _HEADERS })
                },
        }
}

export const { BETAS, CLAUDE_URL, MAX_TOKENS, MAX_TURNS, MODEL, PRAGMA, TIMEOUT } = LIMITS

export { OPS, listing }

export type { Devices, Op } from '@ai-ax/server-ai-share'
