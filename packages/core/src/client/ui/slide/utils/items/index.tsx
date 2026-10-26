import type { Model } from '../../model'
import type { Sections } from '../sections'
import type { createBlocks } from '../blocks'
export const emptyRows = (rows: number, cols: number): string[][] => Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''))
export const createItems = (m: Model, s: Sections, b: ReturnType<typeof createBlocks>) => {
        const { ai, taken, touch } = m
        const addTable = ({ rows, cols, id }: { rows?: number; cols?: number; id?: string }) => {
                if (taken(id)) return `exists: ${id}`
                const r = Math.max(1, Math.min(50, Math.round(rows ?? 3)))
                const c = Math.max(1, Math.min(12, Math.round(cols ?? 3)))
                return s.addItemSection({ kind: 'table', rows: emptyRows(r, c), head: true }, id ? { id } : {})
        }
        const setCell = ({ id, row, col, value }: { id?: string; row: number; col: number; value: string }): string =>
                b.retarget(id, 'table', (tg) => {
                        const rows: string[][] = (tg.value.rows ?? []).map((r: string[]) => r.slice())
                        if (!rows[row] || col < 0 || col >= rows[row].length) return `out of range: ${row},${col}`
                        rows[row][col] = value
                        ai.tx(() => ((ai[tg.path] = { ...tg.value, rows }), touch()))
                        return `cell ${row},${col}: ${value}`
                })
        const tableRows = ({ id, delta }: { id?: string; delta: number }): string =>
                b.retarget(id, 'table', (tg) => {
                        const rows: string[][] = (tg.value.rows ?? []).map((r: string[]) => r.slice())
                        const cols = rows[0]?.length ?? 1
                        if (delta > 0) rows.push(...emptyRows(delta, cols))
                        if (delta < 0 && rows.length > 1) rows.splice(Math.max(1, rows.length + delta))
                        ai.tx(() => ((ai[tg.path] = { ...tg.value, rows }), touch()))
                        return `rows: ${rows.length}`
                })
        const tableCols = ({ id, delta }: { id?: string; delta: number }): string =>
                b.retarget(id, 'table', (tg) => {
                        const rows: string[][] = (tg.value.rows ?? []).map((r: string[]) => r.slice())
                        const cols = rows[0]?.length ?? 1
                        const next = Math.max(1, Math.min(12, cols + delta))
                        rows.forEach((r) => (r.length = next))
                        rows.forEach((r) => r.forEach((v, k) => (r[k] = v ?? '')))
                        ai.tx(() => ((ai[tg.path] = { ...tg.value, rows }), touch()))
                        return `cols: ${next}`
                })
        return { addTable, setCell, tableRows, tableCols }
}
