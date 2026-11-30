import type { Event } from '@ai-ax/client-ui-excel-share'

const _PARSERS: Record<string, (event: Event) => Event | null> = {
        filter: (event) => (event.col ? event : { type: 'clear', key: 'filter' }),
        sort: (event) => (event.col ? event : { type: 'clear', key: 'sort' }),
}

export const parse = (event: Event): Event | null => (Object.hasOwn(_PARSERS, event.type) ? _PARSERS[event.type](event) : event)
