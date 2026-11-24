import type { Event } from '@ai-ax/client-ui-slide-share'

const _clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, Math.round(value)))

const _PARSERS: Record<string, (event: Event) => Event | null> = {
        cols: (event) => ({ ...event, value: _clamp(event.value, 1, 12) }),
        level: (event) => ({ ...event, value: _clamp(event.value / 25, 1, 8) * 25 }),
}

export const parse = (event: Event): Event | null => (Object.hasOwn(_PARSERS, event.type) ? _PARSERS[event.type](event) : event)
