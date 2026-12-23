import core from '#server-ai'
import { createEngine, createPump, settled } from '@ai-ax/share'
import { createClaude } from '@ai-ax/server-ai-executor-claude'
import { createSandbox } from '@ai-ax/server-ai-executor-sandbox'
import type { Devices, Op } from '@ai-ax/server-ai-share'

const _KIND = { start: 1, answer: 2, reject: 3, feed: 4, explain: 5, facts: 6, listing: 7 }

const _base = createEngine(core)

export const { OPS, types, ...LIMITS }: Record<string, any> = _base.ask(_KIND.facts, null)

export const listing = (): Record<string, any[][]> => _base.ask(_KIND.listing, null)

export const explain = (bytes: Uint8Array): any[][] => _base.ask(_KIND.explain, bytes)

export const compile = (op: Op): Uint8Array => _base.compile(op)

export const createExecutor = () => {
        const _engine = createEngine(core)
        const _pump = createPump()
        const _claude = createClaude(LIMITS.CLAUDE_URL, LIMITS.BETAS)
        const _sandbox = createSandbox()
        let _lane = 0
        const _devicesOf = (devices: Devices, lane: number): Record<string, (args: any[]) => any> => {
                const write = (text: string | null) => void (text && devices.write?.(text))
                return {
                        mint: async ([path]) => (devices.mint ? (await devices.mint(path)) || '' : null),
                        post: ([body]) => _claude.post(body, devices, (bytes) => write(_engine.ask(_KIND.feed, [lane, bytes]))),
                        write: async ([text]) => write(text),
                        read: async ([path]) => (await devices.read?.(path)) ?? null,
                        spawn: (args) => _sandbox.spawn(args, devices),
                }
        }
        return {
                async run(bytes: Uint8Array, devices: Devices) {
                        const lane = _lane++
                        const told = ({ error, value }: any) => (error === undefined ? _engine.ask(_KIND.answer, [lane, value]) : _engine.ask(_KIND.reject, [lane, error]))
                        return settled(await _pump.until(_devicesOf(devices, lane), _engine.ask(_KIND.start, [lane, bytes]), told))
                },
                debug: _pump.debug,
                trace: _pump.trace,
        }
}
