import type { Event } from '@ai-ax/client-ui-plan-share'

const _VIEWS = ['day', 'week', 'month']

const _PARSERS: Record<string, (event: Event) => Event | null> = {
        view: (event) => (_VIEWS.includes(event.view) ? event : null),
        shift: (event) => (event.dir === 'prev' || event.dir === 'next' ? event : null),
        day: (event) => (/^\d{4}-\d{2}-\d{2}$/.test(event.date) ? event : null),
}

export const parse = (event: Event): Event | null => (Object.hasOwn(_PARSERS, event.type) ? _PARSERS[event.type](event) : event)
