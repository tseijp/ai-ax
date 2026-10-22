import { indexOf, letterOf } from './const'
import type { ColDef, Query, Sel } from './types'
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
export const isNum = (v: string) => v.trim() !== '' && !Number.isNaN(Number(v.replace(/[,¥%]/g, '')))
export const toNum = (v: string) => Number(String(v).replace(/[,¥%]/g, '')) || 0
export const fmt = (kind: string, v: string): string => {
        if (v === '' || v === undefined || v === null) return ''
        if (kind === 'number' && isNum(v)) return toNum(v).toLocaleString('ja-JP')
        if (kind === 'yen' && isNum(v)) return `¥${toNum(v).toLocaleString('ja-JP')}`
        if (kind === 'percent' && isNum(v)) return `${toNum(v)}%`
        if (kind === 'date') return v.length >= 10 ? v.slice(5, 10).replace('-', '/') : v
        if (kind === 'datetime') return v.replace('T', ' ').slice(0, 16)
        if (kind === 'check') return v === 'true' ? '✓' : ''
        return v
}
export const alignOf = (kind: string) => (kind === 'number' || kind === 'yen' || kind === 'percent' ? 'right' : kind === 'check' || kind === 'date' ? 'center' : 'left')
export const compare = (kind: string, a: string, b: string): number => {
        if ((kind === 'number' || kind === 'yen' || kind === 'percent') && (isNum(a) || isNum(b))) return toNum(a) - toNum(b)
        if (a === '' && b !== '') return 1
        if (b === '' && a !== '') return -1
        return a.localeCompare(b, 'ja')
}
export interface Lane {
        col: number
        start: number
        span: number
}
export const lanesOf = (cols: ColDef[], spanOf: (kind: string, width?: number) => number): Lane[] => {
        let at = 0
        return cols.map((c, col) => {
                const span = spanOf(c.kind, c.width)
                const lane = { col, start: at, span }
                at += span
                return lane
        })
}
export const laneAt = (lanes: Lane[], square: number): Lane | undefined => lanes.find((l) => square >= l.start && square < l.start + l.span)
export interface Rowed<T> {
        row: T
        values: Record<string, string>
}
export const applyQuery = <T>(rows: Rowed<T>[], cols: ColDef[], q: Query): Rowed<T>[] => {
        let out = rows
        if (q.filterCol) out = out.filter((r) => matches(r.values[q.filterCol] ?? '', q.filterVal))
        if (q.sortCol) {
                const kind = cols.find((c) => c.id === q.sortCol)?.kind ?? 'text'
                const dir = q.sortDir === 'desc' ? -1 : 1
                out = [...out].sort((a, b) => dir * compare(kind, a.values[q.sortCol] ?? '', b.values[q.sortCol] ?? ''))
        }
        return out
}
export const matches = (cell: string, value: string) => (value === '' ? cell === '' : cell.split(',').map((x) => x.trim()).includes(value))
export const shownCols = (cols: ColDef[], picked: string[]): ColDef[] => (picked.length === 0 ? cols : cols.filter((c) => picked.includes(c.id)))
export const valuesOf = <T>(rows: Rowed<T>[], col: string): string[] => [...new Set(rows.flatMap((r) => (r.values[col] ?? '').split(',').map((x) => x.trim())))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'ja'))
export const groupsOf = (col: ColDef | undefined, values: string[]): string[] => {
        if (!col) return []
        if (col.options?.length) return col.options
        if (col.kind === 'check') return ['true', 'false']
        return values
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
export const download = (name: string, text: string, type = 'text/csv') => {
        const url = URL.createObjectURL(new Blob([new Uint8Array([0xef, 0xbb, 0xbf]), text], { type }))
        const a = document.createElement('a')
        a.href = url
        a.download = name
        a.click()
        URL.revokeObjectURL(url)
}
export const pickFile = (accept: string) =>
        new Promise<File | null>((res) => {
                const input = document.createElement('input')
                input.type = 'file'
                input.accept = accept
                input.oncancel = () => res(null)
                input.onchange = () => res(input.files?.[0] ?? null)
                input.click()
        })
