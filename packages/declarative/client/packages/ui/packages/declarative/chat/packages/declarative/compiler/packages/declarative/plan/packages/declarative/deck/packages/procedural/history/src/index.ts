import type { Command, Talk } from '@ai-ax/client-ui-chat-share'

export interface Row {
        id: string
        title: string
        at: number
}

export interface Past {
        prompt: string
        reply: string
        tools: string[]
}

const _ago = (at: number, now: number) => {
        const span = Math.max(0, (now - at) / 1000)
        if (span < 60) return 'たった今'
        if (span < 3600) return `${Math.floor(span / 60)} 分前`
        if (span < 86400) return `${Math.floor(span / 3600)} 時間前`
        return `${Math.floor(span / 86400)} 日前`
}

export const listOf = (rows: Row[], now: number): Command[] => rows.map((row) => ({ name: row.id, label: row.title, desc: _ago(row.at, now), kind: 'chat' }))

export const woven = (turns: Past[]): Talk[] =>
        turns.flatMap(({ prompt, reply, tools }) => [
                { role: 'user', text: prompt, tools: [] },
                { role: 'agent', text: reply, tools: tools.map((name) => ({ server: '', name })) },
        ])

export const seqOf = (turns: Past[]) => turns.reduce((sum, { tools }) => sum + 1 + tools.length, 0)
