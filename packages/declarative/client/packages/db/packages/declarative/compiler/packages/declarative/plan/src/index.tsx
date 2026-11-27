import { FIT, WIDE } from '@ai-ax/client-db-share'
import { IDLE as _IDLE, send as _send, state as _state, wantOf } from '@ai-ax/client-db-compiler-share'
import { toEdge, toLeft, toMarks, toMoved, toTarget, toText } from '@ai-ax/client-db-compiler-plan-cursor'
import { committed, write } from './write.tsx'
import type { Code } from '@ai-ax/share'
import type { Event, Snap } from '@ai-ax/client-db-share'

const _FRESH = { top: 1, skip: 0, left: 0, asked: null, ..._IDLE }

const _clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, Math.floor(value)))

const _isFlat = (snap: Snap) => !snap.look.by && !snap.look.desc

const _seen = (snap: Snap, sel: Snap['sel']): Code => _state({ sel, left: sel ? toLeft(snap, sel[1]) : snap.left })

const _PLANS: Record<string, (event: Event, snap: Snap) => Code[]> = {
        ...write,
        boot: (_, snap) => {
                const wanted = wantOf(snap)
                const key = JSON.stringify(wanted)
                const isLost = snap.got === snap.want && snap.shown === ''
                if (!wanted) return snap.pages.length ? [_state({ page: snap.pages[0], ..._FRESH })] : []
                if (snap.want === key && !isLost) return []
                return [_state({ want: key, got: '', asked: wanted.cols }), _send(wanted, 'got', key)]
        },
        sync: () => [_state({ want: '' })],
        page: ({ page }, snap) => [...committed(snap), _state({ page, ..._FRESH })],
        pick: ({ slot, index }, snap) => [...committed(snap), _state({ sel: [slot, index], edit: null, menu: null, note: '' })],
        edit: ({ text }, snap) => {
                if (!toTarget(snap)) return []
                return [_state({ menu: null, edit: { text: text ?? toText(snap), marks: text === undefined ? toMarks(snap) : [], start: 0, stop: 0 } })]
        },
        type: ({ text, start, stop }, snap) => (snap.edit ? [_state({ edit: { ...snap.edit, text, start, stop } })] : []),
        commit: ({ dx, dy }, snap) => [...committed(snap), _state({ edit: null }), _seen(snap, toMoved(snap, dx, dy))],
        cancel: () => [_state({ edit: null })],
        move: ({ dx, dy }, snap) => {
                const slot = snap.sel?.[0] ?? 0
                const isDown = dy > 0 && slot >= snap.tall - 1
                const isUp = dy < 0 && slot === 0 && (snap.top > 1 || snap.skip > 0)
                if (isDown || isUp) return _PLANS.scroll({ type: 'scroll', dy }, snap)
                return [_seen(snap, toMoved(snap, dx, dy))]
        },
        scroll: ({ dy }, snap) => {
                const next = snap.rows[dy]?.[0]
                const isEnd = dy > 0 && next === undefined
                const top = dy > 0 ? (next ?? snap.top) : Math.max(1, snap.top + dy)
                if (isEnd || !snap.page) return []
                if (_isFlat(snap)) return top === snap.top ? [] : [_state({ top })]
                return [_state({ skip: Math.max(0, snap.skip + dy) })]
        },
        slide: ({ dx }, snap) => {
                const left = _clamp(snap.left + dx, 0, toEdge(snap))
                return left === snap.left ? [] : [_state({ left })]
        },
        fit: ({ wide, tall }, snap) => {
                const next = { wide: _clamp(wide, FIT[0], FIT[1]), tall: _clamp(tall, FIT[0], FIT[1]) }
                return next.wide === snap.wide && next.tall === snap.tall ? [] : [_state(next)]
        },
        look: ({ type, ...patch }, snap) => {
                const look = { ...snap.look, ...patch }
                return JSON.stringify(look) === JSON.stringify(snap.look) ? [] : [_state({ look, top: 1, skip: 0, ..._IDLE })]
        },
        sort: ({ desc }, snap) => {
                const by = snap.cols[snap.menu ? snap.menu.index : (snap.sel?.[1] ?? -1)]?.[0]
                return by === undefined ? [] : [_state({ look: { ...snap.look, by, desc: !!desc }, top: 1, skip: 0, ..._IDLE })]
        },
        menu: ({ kind, slot, index, x, y }, snap) => [...committed(snap), _state({ menu: { kind, slot, index, x, y }, edit: null, sel: slot >= -1 && index >= 0 ? [slot, index] : snap.sel })],
        close: (_, snap) => (snap.menu ? [_state({ menu: null })] : []),
        drag: ({ index, width }) => [_state({ drag: [index, _clamp(width, 1, WIDE)] })],
        meta: ({ key, value }) => [_send({ type: 'meta', key, value })],
        undo: (_, snap) => [_send({ type: 'undo', id: snap.id })],
        redo: (_, snap) => [_send({ type: 'redo', id: snap.id })],
        save: () => [_send({ type: 'save' })],
        open: () => [_send({ type: 'open' }), _state({ page: '', want: '', got: '', ..._FRESH })],
        sql: ({ text }) => [_send({ type: 'sql', text }, 'result')],
        exec: ({ text }) => [_send({ type: 'exec', text }, 'result')],
}

export const plan = (event: Event | null, snap: Snap): Code[] => {
        if (!event || !Object.hasOwn(_PLANS, event.type)) return []
        return _PLANS[event.type](event, snap)
}

export const types = Object.keys(_PLANS)
