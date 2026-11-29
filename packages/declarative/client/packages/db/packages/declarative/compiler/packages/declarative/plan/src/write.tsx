import { BATCH, textAt } from '@ai-ax/client-db-share'
import { IDLE as _IDLE, after as _after, clip as _clip, send as _send, state as _state } from '@ai-ax/client-db-compiler-share'
import { toGrid, toLine, toMarks, toTarget, toText, toToggled } from '@ai-ax/client-db-compiler-plan-cursor'
import { toName, toNames, toNext, toUnique } from '@ai-ax/client-db-compiler-plan-name'
import type { Code } from '@ai-ax/share'
import type { Event, Snap } from '@ai-ax/client-db-share'

const _FRESH = { top: 1, skip: 0, left: 0, asked: null, ..._IDLE }

const _spot = (snap: Snap): [slot: number, index: number] => (snap.menu ? [snap.menu.slot, snap.menu.index] : (snap.sel ?? [-2, -1]))

const _rowOf = (snap: Snap): number | undefined => snap.rows[_spot(snap)[0]]?.[0]

const _colOf = (snap: Snap): string | undefined => snap.cols[_spot(snap)[1]]?.[0]

const _cell = (snap: Snap, row: number, col: string, text: string, marks: any[][] = []): Code => _send({ type: 'cell', id: snap.id, page: snap.page, row, col, text, marks })

const _write = (snap: Snap, text: string, marks: any[][]): Code[] => {
        const target = toTarget(snap, _spot(snap))
        if (!target || target.row === 0) return []
        return [_cell(snap, target.row, target.col, text, marks)]
}

const _style = (snap: Snap, row: number, index: number, name: string, value: string | null): Code[] => {
        if (!snap.cols[index]) return []
        return [_send({ type: 'style', id: snap.id, page: snap.page, row, col: snap.cols[index][0], name, value })]
}

const _renamed = (snap: Snap, index: number, text: string): Code[] => {
        const col = snap.cols[index][0]
        if (snap.styles[`0/${col}/label`] !== undefined) return _style(snap, 0, index, 'label', text)
        return [_send({ type: 'col.name', page: snap.page, col, name: text })]
}

const _copied = ({ kind }: Event, snap: Snap): string => {
        const [slot, index] = _spot(snap)
        if (kind === 'row') return toLine(snap, slot)
        if (kind === 'col') return snap.rows.map((_, at) => textAt(snap, at, snap.cols[index]?.[0] ?? '')).join('\n')
        return toText({ ...snap, sel: [slot, index] })
}

const _wiped = ({ kind }: Event, snap: Snap): Code[] => {
        const row = _rowOf(snap)
        const col = _colOf(snap)
        if (kind === 'row') return row ? [_send({ type: 'row.clear', page: snap.page, row })] : []
        if (kind === 'col') return col === undefined ? [] : [_send({ type: 'col.clear', page: snap.page, col })]
        return _write(snap, '', [])
}

export const committed = (snap: Snap): Code[] => {
        const target = toTarget(snap)
        const { edit } = snap
        if (!edit || !target) return []
        const isSame = edit.text === toText(snap) && JSON.stringify(edit.marks) === JSON.stringify(toMarks(snap))
        if (isSame) return []
        if (target.row === 0) return _renamed(snap, target.index, edit.text)
        return _write({ ...snap, menu: null }, edit.text, edit.marks)
}

export const write: Record<string, (event: Event, snap: Snap) => Code[]> = {
        clear: (_, snap) => (toText(snap) ? _write({ ...snap, menu: null }, '', []) : []),
        put: ({ text }, snap) => _write(snap, text, []),
        add: ({ kind, base, as }, snap) => {
                const name = toNext(base ?? kind, kind === 'page' ? snap.pages : snap.fields.map(([found]) => found))
                const made: Code[] = as ? [_send({ type: 'style', id: snap.id, page: snap.page, row: 0, col: name, name: 'kind', value: as })] : []
                if (kind === 'page') return [_send({ type: 'page.add', page: name }), _state({ page: name, ..._FRESH })]
                if (kind === 'col') return [_send({ type: 'col.add', page: snap.page, col: name }), ...made]
                return [_send({ type: 'row.add', id: snap.id, page: snap.page }), _state({ top: Math.max(1, snap.last + 2 - snap.tall), skip: 0, ..._IDLE })]
        },
        insert: ({ kind, side, base }, snap) => {
                const row = _rowOf(snap)
                const index = _spot(snap)[1]
                const before = snap.cols[side === 'after' ? index + 1 : index]?.[0] ?? ''
                const name = toNext(base ?? 'col', snap.fields.map(([found]) => found))
                if (kind === 'row') return row ? [_send({ type: 'row.add', id: snap.id, page: snap.page, at: side === 'after' ? row + 1 : row }), _state({ menu: null })] : []
                return [_send({ type: 'col.add', page: snap.page, col: name, before }), _state({ menu: null })]
        },
        remove: ({ kind }, snap) => {
                const rest = snap.pages.filter((page) => page !== snap.page)
                const row = _rowOf(snap)
                const col = _colOf(snap)
                if (kind === 'page') return rest.length ? [_send({ type: 'page.del', page: snap.page }), _state({ page: rest[0], ..._FRESH })] : []
                if (kind === 'col') return col === undefined ? [] : [_send({ type: 'col.del', page: snap.page, col }), _state(_IDLE)]
                return row ? [_send({ type: 'row.del', id: snap.id, page: snap.page, row }), _state(_IDLE)] : []
        },
        wipe: (event, snap) => [..._wiped(event, snap), _state({ menu: null })],
        copy: (event, snap) => [_clip(_copied(event, snap)), _state({ menu: null })],
        cut: (event, snap) => [_clip(_copied(event, snap)), ..._wiped(event, snap), _state({ menu: null })],
        paste: ({ text }, snap) => {
                const [slot, index] = _spot(snap)
                const cells = toGrid(text ?? '').flatMap((line, dy) => line.map((value, dx): [number | undefined, string | undefined, string] => [snap.rows[slot + dy]?.[0], snap.cols[index + dx]?.[0], value]))
                return [...cells.filter(([row, col]) => !!row && col !== undefined).map(([row, col, value]) => _cell(snap, row!, col!, value)), _state({ menu: null })]
        },
        resize: ({ index }, snap) => (snap.drag?.[0] === index ? [..._style(snap, 0, index, 'width', String(snap.drag[1])), _after({ drag: null })] : [_state({ drag: null })]),
        kind: ({ index, kind, options }, snap) => [..._style(snap, 0, index, 'kind', kind === 'text' ? null : kind), ...(options === undefined ? [] : _style(snap, 0, index, 'options', options === null ? null : JSON.stringify(options))), _state({ menu: null })],
        fill: ({ value }, snap) => {
                const target = toTarget(snap)
                return target?.row ? _style(snap, target.row, target.index, 'fill', value || null) : []
        },
        bold: (_, snap) => {
                const { edit } = snap
                if (edit && edit.start < edit.stop) return [_state({ edit: { ...edit, marks: toToggled(edit.marks, edit.start, edit.stop) } })]
                if (edit) return []
                return _write({ ...snap, menu: null }, toText(snap), toToggled(toMarks(snap), 0, toText(snap).length))
        },
        load: ({ name, names, rows, base }, snap) => {
                const page = toUnique(toName(name) || (base ?? 'page'), snap.pages)
                const cols = toNames(names)
                const count = Math.max(1, Math.ceil(rows.length / BATCH))
                const sends = Array.from({ length: count }, (_, part): Code => _send({ type: 'import', page, names: cols, rows: rows.slice(part * BATCH, (part + 1) * BATCH) }))
                return cols.length ? [...sends, _state({ page, ..._FRESH })] : []
        },
}
