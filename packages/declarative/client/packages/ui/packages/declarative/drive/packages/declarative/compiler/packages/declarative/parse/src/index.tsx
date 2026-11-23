import { keyOf } from '@ai-ax/client-ui-drive-compiler-parse-procedural-keys'
import type { Event } from '@ai-ax/client-ui-drive-share'

const _PARSERS: Record<string, (event: Event) => Event | null> = {
        key: (event) => (keyOf(event as any) ? { ...event, type: keyOf(event as any) } : null),
        click: (event) => ({ type: event.isFolder ? 'folder' : 'pick', id: event.id, call: event.call }),
        dblclick: (event) => ({ type: 'open', id: event.id, call: event.call }),
        drop: (event) => (event.from && event.from !== event.id ? { type: 'move', id: event.from, dir: event.id, call: event.call } : null),
}

export const parse = (event: Event): Event | null => {
        if (!Object.hasOwn(_PARSERS, event.type)) return event
        return _PARSERS[event.type](event)
}
