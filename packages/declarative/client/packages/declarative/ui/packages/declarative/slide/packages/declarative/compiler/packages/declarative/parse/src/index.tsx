import type { Event } from '@ai-ax/client-ui-slide-share'

const _clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, Math.round(value)))

const _PARSERS: Record<string, (event: Event) => Event | null> = {
        cols: (event) => ({ ...event, value: _clamp(event.value, 1, 12) }),
        select: (event) => (typeof event.id === 'string' ? event : null),
        hover: (event) => (event.scene ? event : null),
        drop: (event) => (event.isMoved ? event : { type: 'select', id: event.isSection ? '' : event.id, page: event.page, isKept: true }),
        stretch: (event) => (event.reach || event.isVertical ? event : null),
}

export const parse = (event: Event): Event | null => (Object.hasOwn(_PARSERS, event.type) ? _PARSERS[event.type](event) : event)
