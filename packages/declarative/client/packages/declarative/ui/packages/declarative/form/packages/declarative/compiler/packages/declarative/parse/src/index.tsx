import type { Event } from '@ai-ax/client-ui-form-share'

const _PARSERS: Record<string, (event: Event) => Event | null> = {
        input: (event) => (typeof event.name === 'string' && event.name ? { ...event, value: String(event.value ?? '') } : null),
        submit: (event) => (typeof event.page === 'string' && event.page ? event : null),
}

export const parse = (event: Event): Event | null => (Object.hasOwn(_PARSERS, event.type) ? _PARSERS[event.type](event) : event)
