import { applyQuery, queryOf, shownCols } from '../../../excel/utils/query'
import type { ColDef, Rowed, Sheet } from '../../../excel/types'
import type { Form } from '../model'
import type { RowEntry } from '../../types'
export const createQuery = (f: Form) => {
        const { ai } = f
        const rowed = (pid = ai.page): Rowed<RowEntry>[] => f.alive(pid).map((r) => ({ row: { ...r, page: pid }, values: Object.fromEntries(f.cols(pid).map((c) => [c.id, f.valueOf(r, c)])) }))
        const listed = (pid = ai.page): RowEntry[] => applyQuery(rowed(pid), f.cols(pid), queryOf(ai)).map((x) => x.row)
        const visibleCols = (pid = ai.page): ColDef[] => shownCols(f.cols(pid), ai.shown ?? [])
        return { rowed, listed, visibleCols }
}
export const createSheet = (f: Form) => {
        const q = createQuery(f)
        return (a: any, pid = a.page): Sheet => {
                const cols = () => f.cols(pid)
                const data = () => q.listed(pid)
                const cell = (sq: number, r: number) => `pages/${pid}/cells/${sq}:${r}`
                return {
                        cols,
                        rows: () => data().length,
                        get: (c, i) => {
                                const col = cols()[c]
                                const row = data()[i]
                                return col && row ? f.valueOf(row, col) : ''
                        },
                        set: (c, i, v) => {
                                const col = cols()[c]
                                const row = data()[i]
                                if (!col) return
                                if (row && !col.locked) return void a.set_value({ row: row.id, field: col.id, value: v, page: pid })
                                if (!row && v !== '') return void a.add_row({ page: pid, values: { [col.id]: v } })
                        },
                        setCol: (id, patch) => {
                                const key = f.keyOf(pid, id)
                                if (key) f.input.patch(a, key, { ...(patch.kind ? { field: patch.kind } : {}), ...(patch.options ? { options: patch.options } : {}), ...(patch.name !== undefined ? { title: patch.name } : {}), ...(patch.width ? { width: patch.width } : {}) })
                        },
                        addRow: () => void a.add_row({ page: pid }),
                        removeRow: (i) => {
                                const row = data()[i]
                                if (row) void a.remove_row({ row: row.id, page: pid })
                        },
                        addCol: () => void a.add_field({ field: 'text' }),
                        removeCol: (c) => {
                                const col = cols()[c]
                                if (col) void a.remove_field({ field: col.id, page: pid })
                        },
                        free: {
                                head: () => '',
                                get: (sq, r) => a[cell(sq, r)] ?? '',
                                set: (sq, r, v) => {
                                        if (v === '') delete a[cell(sq, r)]
                                        if (v !== '') a[cell(sq, r)] = v
                                },
                        },
                }
        }
}
