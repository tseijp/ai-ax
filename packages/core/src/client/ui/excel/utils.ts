import { indexOf, letterOf, spanOf } from './const'
import type { ColDef } from '../kind/types'
import type { Sel, Sheet } from './types'
export const addr = (col: number, row: number) => `${letterOf(col)}${row}`
export const parseAddr = (a: string): [number, number] => {
        const m = /^([A-Z]+)(\d+)$/i.exec(a)
        if (!m) return [0, 1]
        return [indexOf(m[1]), Number(m[2])]
}
export const norm = (s: Sel): Sel => ({ col: Math.min(s.col, s.endCol), row: Math.min(s.row, s.endRow), endCol: Math.max(s.col, s.endCol), endRow: Math.max(s.row, s.endRow) })
export const inSel = (s: Sel, col: number, row: number) => {
        const n = norm(s)
        return col >= n.col && col <= n.endCol && row >= n.row && row <= n.endRow
}
export interface Lane {
        col: number
        start: number
        span: number
}
export const lanesOf = (cols: ColDef[]): Lane[] => {
        let at = 0
        return cols.map((c, col) => {
                const span = spanOf(c.kind, c.width)
                const lane = { col, start: at, span }
                at += span
                return lane
        })
}
export const laneAt = (lanes: Lane[], square: number): Lane | undefined => lanes.find((l) => square >= l.start && square < l.start + l.span)
export const laneEnd = (lanes: Lane[]): number => lanes.reduce((n, l) => Math.max(n, l.start + l.span), 0)
export const readCell = (s: Sheet, lanes: Lane[], square: number, row: number): string => {
        const l = laneAt(lanes, square)
        if (l && row === 1) return s.cols()[l.col]?.name ?? ''
        if (l) return row - 2 < s.rows() ? s.get(l.col, row - 2) : ''
        if (row === 1) return s.free?.head(square) ?? ''
        return s.free?.get(square, row) ?? ''
}
export const writeCell = (s: Sheet, lanes: Lane[], square: number, row: number, value: string): void => {
        const l = laneAt(lanes, square)
        if (l && row === 1) return void s.setCol?.(s.cols()[l.col].id, { name: value })
        if (l) return s.set(l.col, row - 2, value)
        if (row === 1) return
        s.free?.set(square, row, value)
}
const quote = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
export const toCsv = (grid: string[][]): string => grid.map((r) => r.map(quote).join(',')).join('\n')
export const fromCsv = (text: string): string[][] => {
        const out: string[][] = []
        let row: string[] = []
        let cur = ''
        let q = false
        for (let i = 0; i < text.length; i++) {
                const c = text[i]
                if (q && c === '"' && text[i + 1] === '"') (cur += '"'), i++
                else if (c === '"') q = !q
                else if (!q && c === ',') (row.push(cur), (cur = ''))
                else if (!q && (c === '\n' || c === '\r')) {
                        if (c === '\r' && text[i + 1] === '\n') i++
                        row.push(cur)
                        out.push(row)
                        row = []
                        cur = ''
                } else cur += c
        }
        if (cur !== '' || row.length) (row.push(cur), out.push(row))
        return out.filter((r) => r.some((v) => v !== ''))
}
