import wasm from '#client-ai-share.wasm'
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
        wait: string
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
        { id: 'claude-fable-5-2', label: 'Fable 5' },
        { id: 'claude-opus-5-5', label: 'Opus 5' },
        { id: 'claude-sonnet-5-5', label: 'Sonnet 5' },
        { id: 'claude-haiku-5-5', label: 'Haiku 5' },
]

export const COMPILER = createCompiler(wasm)
