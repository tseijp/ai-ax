export interface Turn {
        blocks: any[]
        stop: string
        text: string
        tools: string[]
}

export const cut = (buffer: string): [events: any[], rest: string] => {
        const frames = buffer.split('\n\n')
        const lines = frames.slice(0, -1).map((frame) => frame.split('\n').find((line) => line.startsWith('data:')))
        return [lines.filter((line): line is string => !!line).map((line) => JSON.parse(line.slice(5))), frames[frames.length - 1]]
}

const _grow = (block: any, delta: any) => {
        if (delta.type === 'text_delta') return { ...block, text: (block.text ?? '') + delta.text }
        if (delta.type === 'thinking_delta') return { ...block, thinking: (block.thinking ?? '') + delta.thinking }
        if (delta.type === 'signature_delta') return { ...block, signature: delta.signature }
        if (delta.type === 'input_json_delta') return { ...block, json: (block.json ?? '') + delta.partial_json }
        return block
}

const _close = ({ json, ...block }: any) => (json === undefined ? block : { ...block, input: json === '' ? {} : JSON.parse(json) })

export const apply = (turn: Turn, event: any): Turn => {
        const blocks = turn.blocks.slice()
        const isTool = event.type === 'content_block_start' && (event.content_block.type === 'mcp_tool_use' || event.content_block.type === 'tool_use')
        if (event.type === 'content_block_start') blocks[event.index] = event.content_block
        if (event.type === 'content_block_delta') blocks[event.index] = _grow(blocks[event.index], event.delta)
        if (event.type === 'content_block_stop') blocks[event.index] = _close(blocks[event.index])
        if (event.type === 'error') throw new Error(event.error?.message ?? 'stream error')
        return {
                blocks,
                stop: event.type === 'message_delta' ? (event.delta.stop_reason ?? turn.stop) : turn.stop,
                text: event.type === 'content_block_delta' && event.delta.type === 'text_delta' ? event.delta.text : '',
                tools: isTool ? [...turn.tools, event.content_block.name] : turn.tools,
        }
}
