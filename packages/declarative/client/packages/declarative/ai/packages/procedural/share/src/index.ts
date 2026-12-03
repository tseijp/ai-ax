export const AREA = 'chat'

export const KEY = 'chat'

export const MODELS = [
        { id: 'claude-fable-5-2', label: 'Fable 5', desc: '最も困難な課題に' },
        { id: 'claude-opus-5-5', label: 'Opus 5', desc: '複雑なタスク向け' },
        { id: 'claude-sonnet-5-5', label: 'Sonnet 5', desc: '日常のタスクに最適' },
        { id: 'claude-haiku-5-5', label: 'Haiku 5', desc: '素早い回答に最適' },
]

export interface Event {
        type: string
        [key: string]: any
}

export interface Tool {
        server: string
        name: string
}

export interface Talk {
        role: string
        text: string
        tools: Tool[]
        isError?: boolean
}

export interface Command {
        name: string
        label: string
        desc: string
        kind?: string
        prompt?: string
        call?: string
        hint?: number
        isStarter?: boolean
        [key: string]: any
}

export interface Habit {
        name: string
        part: number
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
        model: string
        deck: Command[]
        list: Command[] | null
        pick: number
        place: number[]
        id: string
        seq: number
        mark: number
        spoken: number
        chats: any[]
        habits: Habit[]
        last: string
        store: Record<string, string>
}

export const EMPTY: Chat = { isOpen: false, isBusy: false, isVoice: false, isListening: false, talk: [], draft: '', model: MODELS[0].id, deck: [], list: null, pick: 0, place: [0, 0], id: '', seq: 0, mark: 0, spoken: 0, chats: [], habits: [], last: '', store: {} }

export const chatOf = (snap: Record<string, any>): Chat => ({ ...EMPTY, ...snap[KEY] })

const _has = (text: string, word: string) => text.toLowerCase().includes(word)

export const candsOf = ({ draft, list, deck }: Chat): Command[] => {
        const word = draft.slice(1).trim().toLowerCase()
        if (list) return list.filter((command) => _has(command.label, draft.trim().toLowerCase()))
        if (!draft.startsWith('/')) return []
        return [...deck.filter((command) => command.name.toLowerCase().startsWith(word)), ...deck.filter((command) => !command.name.toLowerCase().startsWith(word) && _has(command.label, word))]
}

export const commandOf = (chat: Chat, name: string) => candsOf(chat).find((command) => command.name === name) ?? chat.deck.find((command) => command.name === name)

export const pickOf = (chat: Chat) => chat.pick % Math.max(1, candsOf(chat).length)

export const startersOf = ({ deck, chats }: Chat, skip: string[], max: number): Command[] => [...deck.filter((command) => command.kind === 'resume' && chats.length > 0), ...deck.filter((command) => command.isStarter && !skip.includes(command.name))].slice(0, max)

export const hintsOf = ({ deck, talk, isBusy }: Chat): Command[] => (isBusy ? [] : deck.filter((command) => command.hint !== undefined && talk.length >= command.hint))

export const stateOf = ({ isListening, isBusy, draft }: Chat) => (isListening ? 'listen' : isBusy ? 'busy' : draft.trim() !== '' ? 'send' : 'mic')
