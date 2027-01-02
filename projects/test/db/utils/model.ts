export interface Aim {
        row: number
        col: number
}

export interface Model {
        ids: number[]
        cols: string[]
        cur: Aim | null
        far: Aim | null
        start: number
        all?: string | null
}

export interface Key {
        key: string
        shift?: boolean
        meta?: boolean
}

export interface Table {
        ids: number[]
        cols: string[]
        rows: string[][]
}

export interface Ink {
        bold?: boolean
        fill?: string
}

export type Shift = [at: number, step: number]

const _ARROWS: Record<string, [row: number, col: number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }

const _LINES: Record<string, string> = { ArrowUp: 'row', ArrowDown: 'row', PageUp: 'row', PageDown: 'row', ArrowLeft: 'col', ArrowRight: 'col', Home: 'col', End: 'col' }

export const NEXT = 1e9

const _INK = '\u0001'

export const textOf = (cell: string) => cell.split(_INK)[0]

export const inkOf = (cell: string): Ink => JSON.parse(cell.split(_INK)[1] ?? '{}')

export const inked = (cell: string, { bold, fill }: Ink) => {
        const ink = { ...(bold && textOf(cell) ? { bold } : {}), ...(fill ? { fill } : {}) }
        return textOf(cell) + (Object.keys(ink).length ? _INK + JSON.stringify(ink) : '')
}

const _held = (value: number, most: number) => Math.max(0, Math.min(value, most))

export const stepped = ({ ids, cols, cur, far, start, all }: Model, { key, shift, meta }: Key, [first, tall, isMade]: [number, number, boolean]): Partial<Model> => {
        const [aim, last, side] = [(shift ? far : null) ?? cur!, ids.length - 1, cols.length - 1]
        const isNext = cur!.row === NEXT
        const from = { ...aim, row: Math.min(aim.row, last + Number(isNext)) }
        const isSeen = from.row >= first && from.row < first + tall
        const _to = (row: number, col: number): Partial<Model> => ({ all: shift && far && all === _LINES[key] && !(meta && ['Home', 'End'].includes(key)) ? all : null, ...(shift ? { far: { row, col } } : { cur: { row, col }, far: null, start: col }) })
        const _under = (row: number) => (isNext && row >= from.row ? NEXT : row)
        const _down = (count: number) => (isNext || (!shift && count === 1 && (isMade || (from.row === last && last >= 0))) ? NEXT : _held((from.row < 0 ? first - 1 : from.row) + count, last))
        if (isNext && shift) return {}
        if (key === 'Home') return _to(meta ? 0 : _under(from.row), 0)
        if (key === 'End') return _to(meta && !isNext ? last : _under(from.row), side)
        if (key === 'PageDown') return _to(_down(tall), from.col)
        if (key === 'PageUp') return _to(from.row < 0 ? -1 : _held(from.row - tall, last), from.col)
        const [down, right] = _ARROWS[key]
        if (right) return _to(_under(from.row), meta ? (right > 0 ? side : 0) : _held(from.col + right, side + Number(!shift)))
        if (meta) return _to(down < 0 ? 0 : isNext ? NEXT : last, from.col)
        if (down > 0) return _to(_down(1), from.col)
        const isHead = from.row < 0 || (from.row === 0 && !shift && isSeen)
        return _to(isHead ? -1 : _held(from.row - 1, last), from.col)
}

export const shifted = (at: number, shifts: Shift[]): number =>
        shifts.reduce((at, [from, step]) => (at < 0 || at < from ? at : step < 0 && at === from ? -1 : at + step), at)

export const pinned = (ids: number[], was: number[], shifts: Shift[]): number[] => {
        const _to = (id: number, [at, step]: Shift) => {
                const on = was[at] ?? (was.at(-1) ?? 0) + 1
                return step < 0 && id === on ? 0 : id >= on ? id + step : id
        }
        return ids.map((id) => shifts.reduce(_to, id)).filter((id) => id > 0)
}

export const slid = (at: number, shifts: Shift[]): number =>
        shifts.reduce((at, [from, step]) => (at < from || (step < 0 && at === from) ? at : at + step), at)

export const filled = (model: Model): Model => {
        const [{ all, cur, far }, last, side] = [model, model.ids.length - 1, model.cols.length - 1]
        const [isRow, isCol] = [all === 'row' || all === 'page', all === 'col' || all === 'page']
        if (!all || !cur || !far) return { ...model, all: null }
        const _to = (aim: Aim, row: number, col: number) => ({ row: isCol ? row : aim.row, col: isRow ? col : aim.col })
        return { ...model, cur: _to(cur, 0, 0), far: _to(far, last, side), start: isRow ? 0 : cur.col }
}

export const followed = ({ ids, cols, cur, far, start }: Model, next: { ids: number[]; cols: string[] }, to: (id: number) => number, near: (row: number) => number): Partial<Model> => {
        const _col = (col: number) => (next.cols.includes(cols[col]) ? next.cols.indexOf(cols[col]) : Math.min(col, next.cols.length - Number(col < cols.length)))
        const _row = (row: number) => (row === NEXT ? NEXT : next.ids.includes(to(ids[row])) ? next.ids.indexOf(to(ids[row])) : _held(near(row), next.ids.length - 1))
        const [_cur, _far] = [cur, far].map((aim) => aim && { row: aim.row < 0 ? -1 : _row(aim.row), col: _col(aim.col) })
        return { ...next, cur: _cur, far: _far, start: _cur && start === cur?.col ? _cur.col : Math.min(start, next.cols.length - 1) }
}

export const boundsOf = ({ cur, far }: Model): number[] => {
        const other = far ?? cur!
        const low = (value: number) => (far ? Math.max(0, value) : value)
        return [low(Math.min(cur!.row, other.row)), Math.min(cur!.col, other.col), Math.max(cur!.row, other.row), Math.max(cur!.col, other.col)]
}

export const areaOf = (model: Model): number[][] => {
        const [top, left, bottom, right] = boundsOf(model)
        const cols = model.cols.map((_, at) => at).slice(left, right + 1)
        return model.ids.slice(Math.max(top, 0), bottom + 1).map((id) => [id, ...cols])
}

export const sheetOf = (area: number[][], { ids, rows }: Table) => {
        const _cell = (text: string) => (/[\t\n\r]/.test(text) || text.startsWith('"') ? `"${text.replace(/"/g, '""')}"` : text)
        const lines = area.map(([id, ...cols]) => cols.map((col) => _cell(textOf(rows[ids.indexOf(id)][col]))).join('\t'))
        return [...lines, ...(lines.length > 1 && lines[lines.length - 1] === '' ? [''] : [])].join('\n')
}

export const put = ({ ids, cols, rows }: Table, cells: [id: number, col: number, text: string][]): Table => {
        const next = rows.map((row) => [...row])
        cells.forEach(([id, col, text]) => (next[ids.indexOf(id)][col] = inked(text, inkOf(next[ids.indexOf(id)][col]))))
        return { ids, cols, rows: next }
}

export const laid = ({ ids, cols, rows }: Table, cells: [id: number, col: number, text: string][]): Table => {
        const next = rows.map((row) => [...row])
        cells.forEach(([id, col, text]) => (next[ids.indexOf(id)][col] = text))
        return { ids, cols, rows: next }
}

export const looksOf = (cells: string[][]): any[][] =>
        cells.flatMap((row, at) => row.flatMap((cell, col) => {
                const { bold, fill } = inkOf(cell)
                return [...(fill ? [[at, col, 'fill', fill]] : []), ...(bold ? [[at, col, 0, textOf(cell).length + Number(textOf(cell).endsWith('\n')), 'bold', '1']] : [])]
        }))

export const painted = ({ ids, cols, rows }: Table, area: number[][], ink: Ink): Table => {
        const next = rows.map((row) => [...row])
        area.forEach(([id, ...at]) => at.forEach((col) => (next[ids.indexOf(id)][col] = inked(next[ids.indexOf(id)][col], { ...inkOf(next[ids.indexOf(id)][col]), ...ink }))))
        return { ids, cols, rows: next }
}

export const pasted = (model: Model, grid: string[][]): [id: number, col: number, text: string][] => {
        const [area, [top, left]] = [areaOf(model), boundsOf(model)]
        const [size, wide] = [area[0].length - 1, grid[0].length]
        const isSpread = grid.length === 1 && model.far !== null
        const line = isSpread ? Array.from({ length: size % wide === 0 ? size : wide }, (_, on) => grid[0][on % wide]) : []
        const rows = isSpread ? area.map(() => line) : grid
        return rows.flatMap((row, at) => row.map((text, on): [number, number, string] => [model.ids[top + at], left + on, text]))
}

const _numOf = (text: string) => {
        const bare = text.replace(/^[-+ ¥￥$%円]+|[-+ ¥￥$%円]+$/g, '')
        return /^[\d.][\d.,]*$/.test(bare) ? Number(bare.replace(/,/g, '')) * (/^[+ ¥￥$]*-/.test(text) ? -1 : 1) : null
}

const _dateOf = (text: string) => {
        const [, year, month, day = 0, hour = 0] = text.match(/^([12]\d{3})[-/年](\d\d?)(?!\d)(?:[^][ \n\t\r]*([-+]?\d+)(?:[^][ \n\t\r]*([-+]?\d+))?)?/u) ?? []
        return year ? (Number(year) * 12 + Number(month)) * 31 + Number(day) + Number(hour) / 24 : null
}

const _met = (a: string, b: string) => {
        const [x, y] = [a, b].map((it) => _numOf(it) ?? _dateOf(it))
        if (x !== null && y !== null && x !== y) return x - y
        if ((x === null) !== (y === null)) return x === null ? 1 : -1
        return Buffer.compare(Buffer.from(a.replace(/[A-Z]/g, (it) => it.toLowerCase())), Buffer.from(b.replace(/[A-Z]/g, (it) => it.toLowerCase())))
}

export const ranked = (rows: [number, string][], isDesc: boolean) => [...rows].sort(([id, a], [on, b]) => Number(!a) - Number(!b) || (isDesc ? _met(b, a) : _met(a, b)) || id - on).map(([id]) => id)
