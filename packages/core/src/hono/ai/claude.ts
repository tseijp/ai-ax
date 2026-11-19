// this file is used only by llm.ts
import { MAX_TURNS } from '../../utils/const'
interface Claude {
        key: string
        api: string
        name: string
        url: string
        model: string
        system: string
        maxTokens: number
}
interface Turn {
        blocks: any[]
        input: number
        cached: number
        output: number
        stop: string
}
const CLAUDE_BETA = 'mcp-client-2025-11-20'
const CLAUDE_VERSION = '2023-06-01'
const parseLine = (line: string) => {
        if (!line.startsWith('data:')) return null
        return JSON.parse(line.slice(5))
}
export const callClaude = (ai: Claude, token: string, messages: any[]) => {
        return fetch(ai.api, {
                method: 'POST',
                headers: {
                        'x-api-key': ai.key,
                        'anthropic-version': CLAUDE_VERSION,
                        'anthropic-beta': CLAUDE_BETA,
                        'content-type': 'application/json',
                },
                body: JSON.stringify({
                        model: ai.model,
                        max_tokens: ai.maxTokens,
                        stream: true,
                        cache_control: { type: 'ephemeral' },
                        system: ai.system,
                        mcp_servers: [{ type: 'url', url: ai.url, name: ai.name, ...(token ? { authorization_token: token } : {}) }],
                        tools: [{ type: 'mcp_toolset', mcp_server_name: ai.name }],
                        messages,
                }),
        })
}
const relay = async (res: Response, write: (text: string) => Promise<any>): Promise<Turn> => {
        const blocks: any[] = []
        let cur: any = null
        let input = 0
        let cached = 0
        let output = 0
        let stop = ''
        const reader = res.body!.getReader()
        const decoder = new TextDecoder()
        let buf = ''
        while (true) {
                const { done, value } = await reader.read()
                if (done) break
                buf += decoder.decode(value, { stream: true })
                const lines = buf.split('\n')
                buf = lines.pop() ?? ''
                for (const line of lines) {
                        const data = parseLine(line)
                        if (!data) continue
                        if (data.type === 'message_start') {
                                const u = data.message?.usage ?? {}
                                input += (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0)
                                cached += u.cache_read_input_tokens ?? 0
                        }
                        if (data.type === 'message_delta') {
                                output = data.usage?.output_tokens ?? output
                                stop = data.delta?.stop_reason ?? stop
                        }
                        if (data.type === 'content_block_start') {
                                cur = { ...data.content_block }
                                blocks.push(cur)
                                if (cur.type === 'mcp_tool_use') await write(`\n[tool] ${cur.server_name} ${cur.name}\n`)
                        }
                        if (data.type === 'content_block_delta' && data.delta?.type === 'text_delta') {
                                cur.text = (cur.text ?? '') + data.delta.text
                                await write(data.delta.text)
                        }
                        if (data.type === 'content_block_delta' && data.delta?.type === 'input_json_delta') cur.partial = (cur.partial ?? '') + data.delta.partial_json
                        if (data.type === 'content_block_delta' && data.delta?.type === 'thinking_delta') cur.thinking = (cur.thinking ?? '') + data.delta.thinking
                        if (data.type === 'content_block_delta' && data.delta?.type === 'signature_delta') cur.signature = (cur.signature ?? '') + data.delta.signature
                        if (data.type === 'content_block_stop' && cur?.partial !== undefined) {
                                cur.input = cur.partial ? JSON.parse(cur.partial) : {}
                                delete cur.partial
                        }
                }
        }
        return { blocks, input, cached, output, stop }
}
export const converse = async (ai: Claude, mint: () => Promise<string>, messages: any[], first: Response, write: (text: string) => Promise<any>, turns = MAX_TURNS) => {
        let res = first
        let input = 0
        let cached = 0
        let output = 0
        let stop = ''
        for (let turn = 0; turn < turns; turn++) {
                const t = await relay(res, write)
                input += t.input
                cached += t.cached
                output += t.output
                stop = t.stop || stop
                if (stop !== 'pause_turn') break
                messages.push({ role: 'assistant', content: t.blocks.filter((b) => b.type !== 'thinking' || b.thinking || b.signature) })
                res = await callClaude(ai, await mint(), messages)
                if (!res.ok) {
                        await write(`\n[error] ${(await res.text()).replace(/\n/g, ' ')}\n`)
                        break
                }
        }
        await write(`\n[usage] input ${input} (cache ${cached}) / output ${output} tokens (${stop})\n`)
}
