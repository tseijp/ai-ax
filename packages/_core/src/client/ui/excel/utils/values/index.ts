import { numeric } from '../../const'
import type { ColDef, Query, QueryState, Rowed } from '../../types'
const blank: QueryState = { filterCol: '', filterVal: '', shown: [], sortCol: '', sortDir: 'asc', group: '', groupVal: '', queryPage: '' }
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
export const alignOf = (kind: string): 'left' | 'right' | 'center' => (numeric(kind) ? 'right' : kind === 'check' || kind === 'date' ? 'center' : 'left')
export const compare = (kind: string, a: string, b: string): number => {
        if (numeric(kind) && (isNum(a) || isNum(b))) return toNum(a) - toNum(b)
        if (a === '' && b !== '') return 1
        if (b === '' && a !== '') return -1
        return a.localeCompare(b, 'ja')
}
export const parts = (v: string): string[] => v.split(',').map((x) => x.trim()).filter(Boolean)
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
export const queryOf = (ai: any): QueryState => (ai.queryPage === ai.page ? { filterCol: ai.filterCol ?? '', filterVal: ai.filterVal ?? '', shown: ai.shown ?? [], sortCol: ai.sortCol ?? '', sortDir: ai.sortDir ?? 'asc', group: ai.group ?? '', groupVal: ai.groupVal ?? '', queryPage: ai.page } : blank)
export const stamped = (ai: any, patch: Partial<QueryState>): QueryState => ({ ...queryOf(ai), ...patch, queryPage: ai.page })
export const search = <T>(rows: Rowed<T>[], text: string): Rowed<T>[] => {
        const q = text.toLowerCase()
        if (q === '') return rows
        return rows.filter((r) => Object.values(r.values).some((v) => v.toLowerCase().includes(q)))
}
