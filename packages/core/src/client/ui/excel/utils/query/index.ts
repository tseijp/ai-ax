import { compare, parts } from '../fmt'
import type { ColDef, Query, Rowed } from '../../types'
export const matches = (cell: string, value: string) => (value === '' ? cell === '' : parts(cell).includes(value))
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
export const shownCols = (cols: ColDef[], picked: string[]): ColDef[] => (picked.length === 0 ? cols : cols.filter((c) => picked.includes(c.id)))
export const valuesOf = <T>(rows: Rowed<T>[], col: string): string[] => [...new Set(rows.flatMap((r) => parts(r.values[col] ?? '')))].sort((a, b) => a.localeCompare(b, 'ja'))
export const groupsOf = (col: ColDef | undefined, values: string[]): string[] => {
        if (!col) return []
        if (col.options?.length) return col.options
        if (col.kind === 'check') return ['true', 'false']
        return values
}
export const queryOf = (ai: any): Query => ({ filterCol: ai.filterCol ?? '', filterVal: ai.filterVal ?? '', shown: ai.shown ?? [], sortCol: ai.sortCol ?? '', sortDir: ai.sortDir ?? 'asc', group: ai.group ?? '' })
export const search = <T>(rows: Rowed<T>[], text: string): Rowed<T>[] => {
        const q = text.toLowerCase()
        if (q === '') return rows
        return rows.filter((r) => Object.values(r.values).some((v) => v.toLowerCase().includes(q)))
}
