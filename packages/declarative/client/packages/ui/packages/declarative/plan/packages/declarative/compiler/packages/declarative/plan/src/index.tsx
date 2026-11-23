import { call, state } from '@ai-ax/client-ui-share'
import { daysOf, shifted } from '@ai-ax/client-ui-plan-compiler-plan-procedural-date'
import type { Code } from '@ai-ax/share'
import type { Event } from '@ai-ax/client-ui-plan-share'

const _view = (snap: Record<string, any>) => snap.view ?? 'week'

const _PLANS: Record<string, (event: Event, snap: Record<string, any>) => Code[]> = {
        today: ({ today }, snap) => [state({ date: today, days: daysOf(today, _view(snap)) })],
        view: ({ view }, snap) => [state({ view, days: daysOf(snap.date, view) })],
        day: ({ date }) => [state({ date, view: 'day', days: daysOf(date, 'day') })],
        shift: ({ dir }, snap) => {
                const date = shifted(snap.date, _view(snap), dir === 'prev' ? -1 : 1)
                return [state({ date, days: daysOf(date, _view(snap)) })]
        },
        cell: ({ date, hour, call: name }) => (name ? [call(name, { date, hour })] : []),
}

export const plan = (event: Event | null, snap: Record<string, any>): Code[] => {
        if (!event || !Object.hasOwn(_PLANS, event.type)) return []
        return _PLANS[event.type](event, snap)
}

export const types = Object.keys(_PLANS)
