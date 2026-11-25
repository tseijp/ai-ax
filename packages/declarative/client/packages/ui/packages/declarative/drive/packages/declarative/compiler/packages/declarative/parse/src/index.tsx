import { keyOf } from '@ai-ax/client-ui-drive-compiler-parse-keys'
import type { Event } from '@ai-ax/client-ui-drive-share'

const _CLICKS: Record<string, (event: Event) => Event> = {
        tree: ({ id, isFolder }) => (isFolder ? { type: 'folder', id, isFold: true } : { type: 'pick', id }),
        list: ({ id }) => ({ type: 'select', id }),
}

const _PARSERS: Record<string, (event: Event) => Event | null> = {
        key: (event) => (keyOf(event as any) ? { type: keyOf(event as any) } : null),
        click: (event) => (_CLICKS[event.zone] ?? _CLICKS.list)(event),
        dblclick: ({ id }) => ({ type: 'open', id }),
        context: ({ id, x, y }) => ({ type: 'menu', id, x, y }),
        drop: (event) => (event.from && event.from !== event.id ? event : null),
}

export const parse = (event: Event): Event | null => {
        if (!Object.hasOwn(_PARSERS, event.type)) return event
        return _PARSERS[event.type](event)
}
