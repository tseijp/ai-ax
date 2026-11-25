import { candsOf, pickOf } from '@ai-ax/client-ui-chat-share'
import { failOf, itemsOf } from '@ai-ax/client-ui-chat-compiler-parse-items'
import type { Chat, Event } from '@ai-ax/client-ui-chat-share'

const _named = (chat: Chat, text: string) => {
        const name = text.slice(1).trim().toLowerCase()
        return chat.deck.find((command) => command.name.toLowerCase() === name) ?? candsOf({ ...chat, draft: text, list: null })[0]
}

const _key = ({ key, shift, composing }: Event, chat: Chat): Event | null => {
        const size = candsOf(chat).length
        if (composing) return null
        if (size > 0 && key === 'ArrowDown') return { type: 'pick', by: 1 }
        if (size > 0 && key === 'ArrowUp') return { type: 'pick', by: size - 1 }
        if (size > 0 && key === 'Escape') return { type: 'draft', text: '', isClosed: true }
        if (size > 0 && key === 'Enter') return { type: 'command', name: candsOf(chat)[pickOf(chat)].name }
        if (key === 'Enter' && !shift) return { type: 'submit', text: chat.draft }
        return null
}

const _submit = ({ text }: Event, chat: Chat): Event | null => {
        const said = String(text ?? chat.draft).trim()
        const found = said.startsWith('/') ? _named(chat, said) : undefined
        if (said === '' || chat.isBusy) return null
        if (found) return { type: 'command', name: found.name }
        return { type: 'send', text: said }
}

const _PARSERS: Record<string, (event: Event, chat: Chat) => Event | null> = {
        key: _key,
        submit: _submit,
        heard: ({ text }, chat) => (chat.isVoice ? { type: 'submit', text } : { type: 'draft', text: `${chat.draft}${text}` }),
        stream: ({ raw, isDone, isError }) => ({ type: 'stream', items: isError ? failOf(raw) : itemsOf(raw), isDone: !!isDone }),
}

export const parse = (event: Event, chat: Chat): Event | null => {
        const parsed = Object.hasOwn(_PARSERS, event.type) ? _PARSERS[event.type](event, chat) : event
        if (parsed && parsed.type !== event.type) return parse({ now: event.now, ...parsed }, chat)
        return parsed
}
