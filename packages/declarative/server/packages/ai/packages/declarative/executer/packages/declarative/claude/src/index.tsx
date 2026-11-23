import { BETAS, CLAUDE_URL } from '@ai-ax/server-ai-share'
import { apply, cut } from '@ai-ax/server-ai-executer-claude-procedural-sse'
import type { Devices } from '@ai-ax/server-ai-share'
import type { Turn } from '@ai-ax/server-ai-executer-claude-procedural-sse'

export const createClaude = () => {
        const _call = (body: any, { key, api }: Devices) => fetch(api ?? CLAUDE_URL, { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-beta': BETAS, 'content-type': 'application/json' }, body: JSON.stringify(body) })
        const _drain = async (res: Response, devices: Devices): Promise<Turn> => {
                const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader()
                let turn: Turn = { blocks: [], stop: '', text: '', tools: [] }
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
        const post = async (body: any, turns: number, devices: Devices): Promise<any> => {
                const res = await _call(body, devices)
                if (!res.ok) return Promise.reject(new Error(`claude ${res.status}: ${await res.text()}`))
                const turn = await _drain(res, devices)
                const next = { ...body, messages: [...body.messages, { role: 'assistant', content: turn.blocks }] }
                if (turn.stop === 'pause_turn' && turns > 1) return post(next, turns - 1, devices).then((rest) => ({ ...rest, tools: [...turn.tools, ...rest.tools] }))
                return { stop: turn.stop, tools: turn.tools, messages: next.messages }
        }
        return { post }
}
