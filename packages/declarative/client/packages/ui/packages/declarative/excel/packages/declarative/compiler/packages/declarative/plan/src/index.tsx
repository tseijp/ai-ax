import { call, state } from '@ai-ax/client-ui-share'
import { sqlOf, toggled } from '@ai-ax/client-ui-excel-compiler-plan-procedural-query'
import type { Code } from '@ai-ax/share'
import type { Event } from '@ai-ax/client-ui-excel-share'

const _CLEARS: Record<string, object> = { filter: { filterCol: '', filterVal: '' }, sort: { sortCol: '', sortDir: 'asc' }, shown: { shown: [] } }

const _PLANS: Record<string, (event: Event, snap: Record<string, any>) => Code[]> = {
        filter: ({ col, value }) => [state({ filterCol: col, filterVal: value ?? '' })],
        sort: ({ col }, snap) => [state({ sortCol: col, sortDir: snap.sortCol === col && snap.sortDir !== 'desc' ? 'desc' : 'asc' })],
        shown: ({ col }, snap) => [state({ shown: toggled(snap.shown, col) })],
        clear: ({ key }) => [state(_CLEARS[key] ?? {})],
        query: ({ page, cols, call: name }, snap) => [call(name, { text: sqlOf(page, cols, snap) })],
}

export const plan = (event: Event | null, snap: Record<string, any>): Code[] => {
        if (!event || !Object.hasOwn(_PLANS, event.type)) return []
        return _PLANS[event.type](event, snap)
}

export const types = Object.keys(_PLANS)
