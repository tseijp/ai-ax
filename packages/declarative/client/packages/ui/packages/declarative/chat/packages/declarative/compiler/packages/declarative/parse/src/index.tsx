import type { Event } from '@ai-ax/client-ui-chat-share'

const _PARSERS: Record<string, (event: Event) => Event | null> = {
        key: ({ key, shift, composing, text }) => (key === 'Enter' && !shift && !composing ? { type: 'send', text } : null),
        send: (event) => (String(event.text ?? '').trim() ? { ...event, text: String(event.text).trim() } : null),
}

export const parse = (event: Event): Event | null => {
        const parsed = Object.hasOwn(_PARSERS, event.type) ? _PARSERS[event.type](event) : event
        if (parsed && parsed.type !== event.type) return parse(parsed)
        return parsed
}
