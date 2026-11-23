import { state } from '@ai-ax/client-ui-share'
import { fitOf, flow, spanOf, widthOf } from '@ai-ax/client-ui-slide-compiler-plan-procedural-grid'
import type { Code } from '@ai-ax/share'
import type { Event } from '@ai-ax/client-ui-slide-share'

const _PLANS: Record<string, (event: Event, snap: Record<string, any>) => Code[]> = {
        cols: ({ value }) => [state({ cols: value, width: widthOf(value) })],
        level: ({ value }) => [state({ level: value })],
        select: ({ id }, snap) => [state({ selected: snap.selected === id ? '' : id, active: String(id).split(':')[0] })],
        zoom: ({ id }) => [state({ zoom: id, selected: '' })],
        place: ({ id, spans }, snap) => {
                const cols = snap.cols ?? 12
                const places = flow((spans as (number | undefined)[]).map((span) => spanOf(span, spans.length)))
                return [state({ [`place/${id}`]: places.map((place) => ({ ...place, fit: fitOf(place.span, cols) })) }, true)]
        },
}

export const plan = (event: Event | null, snap: Record<string, any>): Code[] => {
        if (!event || !Object.hasOwn(_PLANS, event.type)) return []
        return _PLANS[event.type](event, snap)
}

export const types = Object.keys(_PLANS)
