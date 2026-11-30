import { explain } from '@ai-ax/share'
import { compile, prepared, types } from '@ai-ax/server-ai-compiler'
import { createExecutor } from '@ai-ax/server-ai-executor'
import { OPS } from '@ai-ax/server-ai-share'
import type { Devices, Op } from '@ai-ax/server-ai-share'

export const listing = (): Record<string, any[][]> => Object.fromEntries(Object.keys(prepared).map((type) => [type, explain(prepared[type], OPS)]))

export const createAI = () => {
        const _executor = createExecutor()
        return {
                types,
                prepared,
                compile,
                listing,
                explain: (bytes: Uint8Array) => explain(bytes, OPS),
                execute: _executor.run,
                trace: _executor.trace,
                run: (op: Op, devices: Devices) => Promise.resolve().then(() => _executor.run(compile(op), devices)),
                stream(op: Op, devices: Devices) {
                        const { readable, writable } = new TransformStream<string, string>()
                        const writer = writable.getWriter()
                        const done = Promise.resolve().then(() => _executor.run(compile(op), { ...devices, write: (text) => void writer.write(text) }))
                        void done.then(() => writer.close(), (error) => writer.write(`\n[error] ${String(error?.message ?? error)}`).then(() => writer.close()))
                        return new Response(readable.pipeThrough(new TextEncoderStream()), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
                },
        }
}

export { BETAS, CLAUDE_URL, MAX_TOKENS, MAX_TURNS, MODEL, OPS, PRAGMA, TIMEOUT } from '@ai-ax/server-ai-share'

export type { Devices, Op } from '@ai-ax/server-ai-share'
