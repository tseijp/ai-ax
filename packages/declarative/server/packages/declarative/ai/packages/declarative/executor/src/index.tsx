import core from '#server-ai-executor.wasm'
import { createEngine, createPump, settled } from '@ai-ax/share'
import { createClaude } from '@ai-ax/server-ai-executor-claude'
import { createSandbox } from '@ai-ax/server-ai-executor-sandbox'
import type { Account } from '@ai-ax/server-ai-executor-claude'
import type { Loader } from '@ai-ax/server-ai-executor-sandbox'

export interface Devices extends Account, Loader {
        mint?: (path: string) => Promise<string>
        read?: (path: string) => Promise<string | null>
        write?: (text: string) => void
}

const _KIND = { start: 0, answer: 1, reject: 2, feed: 3 }

export const createExecutor = (url: string, betas: string) => {
        const _engine = createEngine(core)
        const _pump = createPump()
        const _claude = createClaude(url, betas)
        const _sandbox = createSandbox()
        let _lane = 0
        const _devicesOf = (devices: Devices, lane: number): Record<string, (args: any[]) => any> => {
                const _write = (text: string | null) => void (text && devices.write?.(text))
                return {
                        mint: async ([path]) => (devices.mint ? (await devices.mint(path)) || '' : null),
                        post: ([body]) => _claude.post(body, devices, (bytes) => _write(_engine.ask(_KIND.feed, [lane, bytes]))),
                        write: async ([text]) => _write(text),
                        read: async ([path]) => (await devices.read?.(path)) ?? null,
                        spawn: (args) => _sandbox.spawn(args, devices),
                }
        }
        return {
                async run(bytes: Uint8Array, devices: Devices) {
                        const _line = _lane++
                        const _told = ({ error, value }: any) => (error === undefined ? _engine.ask(_KIND.answer, [_line, value]) : _engine.ask(_KIND.reject, [_line, error]))
                        return settled(await _pump.until(_devicesOf(devices, _line), _engine.ask(_KIND.start, [_line, bytes]), _told))
                },
                debug: _pump.debug,
                trace: _pump.trace,
        }
}
