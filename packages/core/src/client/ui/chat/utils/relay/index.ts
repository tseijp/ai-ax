import { LLM_PATH } from '../../../../../utils/const'
export interface StreamTool {
        server: string
        name: string
}
export interface StreamItem {
        text: string
        tools: StreamTool[]
        error?: boolean
}
export interface StreamSend {
        prompt: string
        path?: string
        model?: string
        messages?: any[]
        headers?: Record<string, string>
}
export interface StreamUpdate {
        items: StreamItem[]
        delta: string
        raw: string
}
const TOOL_LINE = /^\[tool\] (?:(\S+) )?(\S+)$/
export const createStream = (endpoint = LLM_PATH) => {
        const parse = (raw: string): StreamItem[] => {
                const items: StreamItem[] = [{ text: '', tools: [] }]
                let isAfterTool = false
                for (const line of raw.split('\n')) {
                        if (line.startsWith('[usage]')) continue
                        const tool = TOOL_LINE.exec(line)
                        const last = items[items.length - 1]
                        if (tool) {
                                last.tools.push({ server: tool[1] ?? '', name: tool[2] })
                                isAfterTool = true
                                continue
                        }
                        if (isAfterTool && line.trim() === '') continue
                        if (isAfterTool) {
                                items.push({ text: line, tools: [] })
                                isAfterTool = false
                                continue
                        }
                        last.text = last.text === '' ? line : `${last.text}\n${line}`
                }
                return items.map((it) => ({ ...it, text: it.text.trim() })).filter((it) => it.text !== '' || it.tools.length > 0)
        }
        const send = async (input: StreamSend, update?: (u: StreamUpdate) => void): Promise<StreamItem[]> => {
                const { headers = {}, ...body } = input
                const res = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) })
                if (!res.ok) {
                        const raw = (await res.text()).replace(/\n/g, ' ')
                        const items: StreamItem[] = [{ text: raw, tools: [], error: true }]
                        update?.({ items, delta: raw, raw })
                        return items
                }
                const reader = res.body!.getReader()
                const decoder = new TextDecoder()
                let raw = ''
                while (true) {
                        const { done, value } = await reader.read()
                        if (done) break
                        const delta = decoder.decode(value, { stream: true })
                        raw += delta
                        update?.({ items: parse(raw), delta, raw })
                }
                return parse(raw)
        }
        return { parse, send }
}
