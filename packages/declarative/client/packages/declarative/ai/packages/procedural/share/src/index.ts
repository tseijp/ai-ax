import wasm from '#client-ai'
import { createCompiler } from '@ai-ax/client-share'

export interface Tool {
        server: string
        name: string
}

export interface Talk {
        role: 'user' | 'agent'
        text: string
        tools: Tool[]
        isError?: boolean
}

export interface Command {
        name: string
        label: string
        desc?: string
        kind?: string
        call?: string
        prompt?: string
        hint?: number
        isStarter?: boolean
}

export interface Habit {
        name: string
        part: number | null
        after: string
        count: number
}

export interface Chat {
        isOpen: boolean
        isBusy: boolean
        isVoice: boolean
        isListening: boolean
        talk: Talk[]
        draft: string
        asked: string
        model: string
        deck: Command[]
        list: Command[] | null
        pick: number
        place: [x: number, y: number]
        id: string
        seq: number
        mark: number
        spoken: number
        chats: any[]
        habits: Habit[]
        last: string
        store: Record<string, string>
}

export interface Event {
        type: string
        [key: string]: any
}

export const AREA = 'chat'

export const MODELS = [
        { id: 'claude-fable-5-2', label: 'Fable 5', desc: '最も困難な課題に' },
        { id: 'claude-opus-5-5', label: 'Opus 5', desc: '複雑なタスク向け' },
        { id: 'claude-sonnet-5-5', label: 'Sonnet 5', desc: '日常のタスクに最適' },
        { id: 'claude-haiku-5-5', label: 'Haiku 5', desc: '素早い回答に最適' },
]

export const COMPILER = createCompiler(wasm)

const _seen = (name: string, { deck, list, draft, pick, isBusy, isListening, talk, chats }: Chat, args?: any) =>
        COMPILER.seen(name, { deck, list, draft, pick, isBusy, isListening, talk: name === 'hints' ? talk.map(() => 0) : [], chats: chats.slice(0, 1) }, args)

const _listed = (name: string, chat: Chat, args?: any): Command[] => _seen(name, chat, args).map((at: number) => (chat.list && name === 'cands' ? chat.list : chat.deck)[at])

export const chatOf = (snap: Record<string, any>): Chat => snap[AREA] ?? COMPILER.fresh

export const candsOf = (chat: Chat) => _listed('cands', chat)

export const hintsOf = (chat: Chat) => _listed('hints', chat)

export const startersOf = (chat: Chat, skip: string[], max: number) => _listed('starters', chat, [skip, max])

export const pickOf = (chat: Chat): number => _seen('pick', chat)

export const stateOf = (chat: Chat): string => _seen('state', chat)
