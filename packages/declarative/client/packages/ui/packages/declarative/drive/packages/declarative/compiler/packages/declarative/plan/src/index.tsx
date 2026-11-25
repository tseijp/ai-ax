import { emit, state } from '@ai-ax/client-ui-share'
import { LIMIT, localOf } from '@ai-ax/client-ui-drive-share'
import { closed, put, toggled } from '@ai-ax/client-ui-drive-compiler-plan-share'
import { nav } from '@ai-ax/client-ui-drive-compiler-plan-nav'
import { file } from '@ai-ax/client-ui-drive-compiler-plan-file'
import type { Code } from '@ai-ax/share'
import type { Event } from '@ai-ax/client-ui-drive-share'
import type { Snap } from '@ai-ax/client-ui-drive-compiler-plan-share'

const _PLANS: Record<string, (event: Event, snap: Snap) => Code[]> = {
        ...nav,
        ...file,
        boot: ({ calls = {}, self = '', limit = LIMIT, refuse = '' }, snap) => [put(snap, { calls, self, limit, refuse }), emit('mount'), emit('route')],
        bar: (_, snap) => [state({ bar: snap.bar === false })],
        band: (_, snap) => [state({ band: snap.band === false })],
        fold: ({ id }, snap) => [state({ expand: toggled(snap.expand, id) })],
        display: ({ value }) => [state({ display: value })],
        filter: ({ chip, value }, snap) => [...closed(snap), state({ filters: { ...snap.filters, [chip]: snap.filters?.[chip] === value ? '' : value } })],
        search: ({ text }) => [state({ query: text })],
        drawer: ({ isOpen }, snap) => [put(snap, { isDrawer: !!isOpen })],
        menu: ({ id, x, y }, snap) => [state({ menu: x === undefined && snap.menu === id ? '' : id }), state({ point: x === undefined ? null : [x, y] }, true)],
        close: (_, snap) => closed(snap),
        check: ({ id }, snap) => [put(snap, { checked: toggled(localOf(snap).checked, id) })],
        checkAll: ({ ids }, snap) => [put(snap, { checked: ids.every((id: string) => localOf(snap).checked.includes(id)) ? [] : ids })],
}

export const plan = (event: Event | null, snap: Snap): Code[] => {
        if (!event || !Object.hasOwn(_PLANS, event.type)) return []
        return _PLANS[event.type](event, snap)
}

export const types = Object.keys(_PLANS)
