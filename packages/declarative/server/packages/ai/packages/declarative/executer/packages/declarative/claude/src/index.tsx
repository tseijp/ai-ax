import { BETAS, CLAUDE_URL } from '@ai-ax/server-ai-share'
import { fill } from '@ai-ax/server-ai-executer-share'
import { START, apply, cut, usageOf } from '@ai-ax/server-ai-executer-claude-sse'
import type { Devices } from '@ai-ax/server-ai-share'
import type { Turn } from '@ai-ax/server-ai-executer-claude-sse'

export const createClaude = () => {
        const _call = (body: any, { key, api }: Devices) => fetch(api ?? CLAUDE_URL, { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-beta': BETAS, 'content-type': 'application/json' }, body: JSON.stringify(body) })
        const _drain = async (res: Response, devices: Devices): Promise<Turn> => {
                const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader()
                let turn: Turn = START
                let buffer = ''
                for (let part = await reader.read(); !part.done; part = await reader.read()) {
                        const [events, rest] = cut(buffer + part.value)
                        buffer = rest
                        for (const event of events) {
                                turn = apply(turn, event)
                                if (turn.text) devices.write?.(turn.text)
                        }
                }
                return turn
        }
        const _turns = async (path: string, body: any, turns: number, devices: Devices): Promise<any> => {
                const token = devices.mint ? await devices.mint(path) : ''
                if (devices.mint && !token) return Promise.reject(new Error('forbidden'))
                const res = await _call(fill(body, token), devices)
                if (!res.ok) return Promise.reject(new Error(`claude ${res.status}: ${(await res.text()).replace(/\n/g, ' ')}`))
                const turn = await _drain(res, devices)
                const next = { ...body, messages: [...body.messages, { role: 'assistant', content: turn.blocks }] }
                if (turn.stop === 'pause_turn' && turns > 1) return _turns(path, next, turns - 1, devices).then((rest) => ({ ...rest, tools: [...turn.tools, ...rest.tools], usage: rest.usage.map((count: number, at: number) => count + turn.usage[at]) }))
                return { stop: turn.stop, tools: turn.tools, messages: next.messages, usage: turn.usage }
        }
        return {
                async post(path: string, body: any, turns: number, devices: Devices) {
                        const out = await _turns(path, body, turns, devices)
                        devices.write?.(usageOf(out.usage, out.stop))
                        return out
                },
        }
}
