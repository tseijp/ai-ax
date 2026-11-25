import type { Talk } from '@ai-ax/client-ui-chat-share'

interface Grown {
        items: Talk[]
        isAfter: boolean
}

const _TOOL = /^\[tool\] (?:(\S+) )?(\S+)$/

const _ERROR = '[error]'

const _EMPTY: Talk = { role: 'agent', text: '', tools: [] }

const _grow = ({ items, isAfter }: Grown, line: string): Grown => {
        const tool = _TOOL.exec(line)
        const last = items[items.length - 1]
        if (line.startsWith(_ERROR)) return { items: [...items, { ..._EMPTY, text: line.slice(_ERROR.length).trim(), isError: true }, _EMPTY], isAfter: false }
        if (tool) return { items: [...items.slice(0, -1), { ...last, tools: [...last.tools, { server: tool[1] ?? '', name: tool[2] }] }], isAfter: true }
        if (isAfter && line.trim() === '') return { items, isAfter }
        if (isAfter) return { items: [...items, { ..._EMPTY, text: line }], isAfter: false }
        return { items: [...items.slice(0, -1), { ...last, text: last.text === '' ? line : `${last.text}\n${line}` }], isAfter }
}

export const itemsOf = (raw: string): Talk[] => {
        const lines = raw.split('\n').filter((line) => !line.startsWith('[usage]'))
        const { items } = lines.reduce(_grow, { items: [_EMPTY], isAfter: false })
        return items.map((item) => ({ ...item, text: item.text.trim() })).filter((item) => item.text !== '' || item.tools.length > 0)
}

export const failOf = (raw: string): Talk[] => [{ ..._EMPTY, text: raw.replace(/\n/g, ' '), isError: true }]
