import { call, emit, state } from '@ai-ax/client-ui-share'
import { toggled } from '@ai-ax/client-ui-drive-compiler-plan-procedural-list'
import type { Code } from '@ai-ax/share'
import type { Event } from '@ai-ax/client-ui-drive-share'

const _CLOSED = { menu: '', dragging: '' }

const _named = (name: string | undefined, input: any): Code[] => (name ? [call(name, input)] : [])

const _PLANS: Record<string, (event: Event, snap: Record<string, any>) => Code[]> = {
        bar: (_, snap) => [state({ bar: snap.bar === false })],
        chat: (_, snap) => [state({ chat: !snap.chat })],
        band: (_, snap) => [state({ band: snap.band === false })],
        fold: ({ id }, snap) => [state({ expand: toggled(snap.expand, id) })],
        menu: ({ id }, snap) => [state({ menu: snap.menu === id ? '' : id }, true)],
        close: () => [state(_CLOSED, true)],
        folder: ({ id, call: name }, snap) => [state({ mode: '', folder: id, picked: '', expand: toggled(snap.expand, id) }), state(_CLOSED, true), ..._named(name, { path: id })],
        pick: ({ id, call: name }) => [state({ picked: id }), state(_CLOSED, true), ..._named(name, { id })],
        open: ({ id, call: name }) => [..._named(name, { id }), emit('open', id)],
        mode: ({ mode }) => [state({ mode, folder: '', picked: '' }), state(_CLOSED, true)],
        crumb: ({ path }) => [state({ mode: '', folder: path, picked: '' })],
        display: ({ value }) => [state({ display: value })],
        search: ({ text }) => [state({ query: text }, true)],
        preview: ({ mode }) => [state({ preview: mode })],
        move: ({ id, dir, call: name }) => [state(_CLOSED, true), ..._named(name, { id, dir })],
        undo: ({ call: name }) => _named(name ?? 'undo', {}),
        redo: ({ call: name }) => _named(name ?? 'redo', {}),
}

export const plan = (event: Event | null, snap: Record<string, any>): Code[] => {
        if (!event || !Object.hasOwn(_PLANS, event.type)) return []
        return _PLANS[event.type](event, snap)
}

export const types = Object.keys(_PLANS)
