import { BATCH, ROWS, WIDE } from '@ai-ax/client-db-share'
import { IDLE as _IDLE, send as _send, state as _state } from '@ai-ax/client-db-compiler-share'
import { toMarks, toMoved, toTarget, toText, toToggled } from '@ai-ax/client-db-compiler-plan-procedural-cursor'
import { toName, toNames, toNext, toUnique } from '@ai-ax/client-db-compiler-plan-procedural-name'
import type { Code } from '@ai-ax/share'
import type { Event, Snap } from '@ai-ax/client-db-share'

const _show = (snap: Snap, page: string, top: number, patch: object = {}): Code[] => [_state({ page, top, ...patch }), _send({ type: 'window', id: snap.id, page, top, size: ROWS })]

const _write = (snap: Snap, text: string, marks: any[][]): Code[] => {
        const target = toTarget(snap)
        if (!target || target.row === 0) return []
        return [_send({ type: 'cell', id: snap.id, page: snap.page, row: target.row, col: target.col, text, marks })]
}

const _style = (snap: Snap, row: number, index: number, name: string, value: string | null): Code[] => {
        if (!snap.cols[index]) return []
        return [_send({ type: 'style', id: snap.id, page: snap.page, row, col: snap.cols[index][0], name, value })]
}

const _commit = (snap: Snap): Code[] => {
        const target = toTarget(snap)
        const { edit, page } = snap
        if (!edit || !target) return []
        const isSame = edit.text === toText(snap) && JSON.stringify(edit.marks) === JSON.stringify(toMarks(snap))
        if (isSame) return []
        if (target.row === 0) return [_send({ type: 'col.name', page, col: target.col, name: edit.text })]
        return _write(snap, edit.text, edit.marks)
}

const _PLANS: Record<string, (event: Event, snap: Snap) => Code[]> = {
        boot: (_, snap) => (!snap.page && snap.pages.length ? _show(snap, snap.pages[0], 1) : []),
        sync: (_, snap) => (snap.page ? _show(snap, snap.page, snap.top) : []),
        page: ({ page }, snap) => [..._commit(snap), ..._show(snap, page, 1, _IDLE)],
        pick: ({ slot, index }, snap) => [..._commit(snap), _state({ sel: [slot, index], edit: null, note: '' })],
        edit: ({ text }, snap) => {
                if (!toTarget(snap)) return []
                return [_state({ edit: { text: text ?? toText(snap), marks: text === undefined ? toMarks(snap) : [], start: 0, stop: 0 } })]
        },
        type: ({ text, start, stop }, snap) => (snap.edit ? [_state({ edit: { ...snap.edit, text, start, stop } })] : []),
        commit: ({ dx, dy }, snap) => [..._commit(snap), _state({ edit: null, sel: toMoved(snap, dx, dy) })],
        cancel: () => [_state({ edit: null })],
        clear: (_, snap) => (toText(snap) ? _write(snap, '', []) : []),
        put: ({ text }, snap) => _write(snap, text, []),
        move: ({ dx, dy }, snap) => {
                const slot = snap.sel?.[0] ?? 0
                const isDown = dy > 0 && slot === ROWS - 1
                const isUp = dy < 0 && slot === 0 && snap.top > 1
                if (isDown || isUp) return _PLANS.scroll({ type: 'scroll', dy }, snap)
                return [_state({ sel: toMoved(snap, dx, dy) })]
        },
        scroll: ({ dy }, snap) => {
                const top = dy > 0 ? (snap.rows[dy]?.[0] ?? snap.top) : Math.max(1, snap.top + dy)
                const isEnd = dy > 0 && snap.rows.length < ROWS
                if (isEnd || !snap.page || top === snap.top) return []
                return _show(snap, snap.page, top)
        },
        add: ({ kind, base }, snap) => {
                const cols = snap.cols.map(([name]) => name)
                const name = toNext(base ?? kind, kind === 'page' ? snap.pages : cols)
                if (kind === 'page') return [_send({ type: 'page.add', page: name }), ..._show(snap, name, 1, _IDLE)]
                if (kind === 'col') return [_send({ type: 'col.add', page: snap.page, col: name })]
                return [_send({ type: 'row.add', page: snap.page }), ..._show(snap, snap.page, Math.max(1, snap.last + 2 - ROWS))]
        },
        remove: ({ kind }, snap) => {
                const target = toTarget(snap)
                const rest = snap.pages.filter((page) => page !== snap.page)
                if (kind === 'page') return rest.length ? [_send({ type: 'page.del', page: snap.page }), ..._show(snap, rest[0], 1, _IDLE)] : []
                if (!target) return []
                if (kind === 'col') return [_send({ type: 'col.del', page: snap.page, col: target.col }), _state(_IDLE)]
                return target.row ? [_send({ type: 'row.del', page: snap.page, row: target.row }), _state(_IDLE)] : []
        },
        resize: ({ index, width }, snap) => _style(snap, 0, index, 'width', String(Math.max(1, Math.min(WIDE, width)))),
        kind: ({ index, kind }, snap) => _style(snap, 0, index, 'kind', kind === 'text' ? null : kind),
        fill: ({ value }, snap) => {
                const target = toTarget(snap)
                return target?.row ? _style(snap, target.row, target.index, 'fill', value || null) : []
        },
        bold: (_, snap) => {
                const { edit } = snap
                if (edit && edit.start < edit.stop) return [_state({ edit: { ...edit, marks: toToggled(edit.marks, edit.start, edit.stop) } })]
                if (edit) return []
                return _write(snap, toText(snap), toToggled(toMarks(snap), 0, toText(snap).length))
        },
        load: ({ name, names, rows, base }, snap) => {
                const page = toUnique(toName(name) || (base ?? 'page'), snap.pages)
                const cols = toNames(names)
                const count = Math.max(1, Math.ceil(rows.length / BATCH))
                const sends = Array.from({ length: count }, (_, part): Code => _send({ type: 'import', page, names: cols, rows: rows.slice(part * BATCH, (part + 1) * BATCH) }))
                return cols.length ? [...sends, ..._show(snap, page, 1, _IDLE)] : []
        },
        meta: ({ key, value }) => [_send({ type: 'meta', key, value })],
        undo: (_, snap) => [_send({ type: 'undo', id: snap.id })],
        redo: (_, snap) => [_send({ type: 'redo', id: snap.id })],
        save: () => [_send({ type: 'save' })],
        open: () => [_send({ type: 'open' }), _state({ page: '', ..._IDLE })],
        sql: ({ text }) => [_send({ type: 'sql', text }, 'result')],
        exec: ({ text }) => [_send({ type: 'exec', text }, 'result')],
}

export const plan = (event: Event | null, snap: Snap): Code[] => {
        if (!event || !Object.hasOwn(_PLANS, event.type)) return []
        return _PLANS[event.type](event, snap)
}

export const types = Object.keys(_PLANS)
