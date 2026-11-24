import type { Talk } from '@ai-ax/client-ui-chat-share'

interface Turn {
        role: string
        content: string
}

const _PAST = 40

const _TITLE = 40

const _join = (turns: Turn[], turn: Talk): Turn[] => {
        const last = turns[turns.length - 1]
        const isJoined = turn.role === 'agent' && last?.role === 'assistant'
        if (isJoined) return [...turns.slice(0, -1), { role: 'assistant', content: `${last.content}\n\n${turn.text}` }]
        return [...turns, { role: turn.role === 'agent' ? 'assistant' : 'user', content: turn.text }]
}

export const asked = (talk: Talk[], text: string): Talk[] => [...talk, { role: 'user', text, tools: [] }]

export const turnsOf = (talk: Talk[]): Turn[] =>
        talk
                .filter((turn) => !turn.isError && turn.text !== '')
                .reduce(_join, [])
                .slice(-_PAST)

export const replyOf = (items: Talk[]) => {
        const said = items.filter((item) => !item.isError)
        return { reply: said.map((item) => item.text).filter((text) => text !== '').join('\n\n'), tools: said.flatMap((item) => item.tools.map((tool) => tool.name)) }
}

export const textOf = (items: Talk[]) => items.map((item) => (item.tools.length ? `${item.text}\n` : item.text)).join('\n')

export const caption = (text: string) => text.replace(/\s+/g, ' ').trim().slice(0, _TITLE)
