import { createForm } from './model'
import { keyOf } from './actions'
import { ctx } from './context'
import { FieldView, RowContext } from './ui/field'
import { FieldBar } from './ui/bar'
import { Card, Cards, Kanban, Pinned } from './ui/cards'
import { RowInput, RowModal } from './ui/input'
import { applyQuery, lanesOf, shownCols } from '../excel/utils'
import { spanOf } from '../excel/const'
import type { Model } from '../slide/model'
import type { ColDef, Query, Sheet } from '../excel/types'
import type { RowEntry } from './types'
export const shell = (ai: any, m: Model) => {
        ctx.ai = ai
        ctx.f = createForm(m)
        const f = ctx.f
        const rowed = (pid = ai.page) => f.alive(pid).map((r) => ({ row: r, values: Object.fromEntries(f.cols(pid).map((c) => [c.id, f.valueOf(r, c)])) }))
        const query = (): Query => ({ filterCol: ai.filterCol, filterVal: ai.filterVal, shown: ai.shown ?? [], sortCol: ai.sortCol, sortDir: ai.sortDir, group: ai.group })
        const listed = (pid = ai.page): RowEntry[] => applyQuery(rowed(pid), f.cols(pid), query()).map((x) => x.row)
        const visibleCols = (pid = ai.page): ColDef[] => shownCols(f.cols(pid), ai.shown ?? [])
        const sheet = (a: any, pid = a.page): Sheet => {
                const cols = () => f.cols(pid).map((c) => ({ ...c, width: f.fields(pid).find((x) => x.id === c.id)?.width }))
                const data = () => listed(pid)
                const free = (c: number, r: number): string => a[`pages/${pid}/cells/${c}:${r}`] ?? ''
                const at = (c: number): ColDef | undefined => {
                        const l = lanesOf(cols(), spanOf).find((x) => x.start === c)
                        return l ? cols()[l.col] : undefined
                }
                return {
                        cols,
                        rows: () => data().length,
                        head: () => 1,
                        free: true,
                        get: (c, r) => {
                                const col = at(c)
                                if (r === 1 && col) return col.name
                                const row = data()[r - 2]
                                if (col && row) return f.valueOf(row, col)
                                if (col) return ''
                                return free(c, r)
                        },
                        set: (c, r, v) => {
                                const col = at(c)
                                const row = data()[r - 2]
                                if (r === 1 && col) return void a.set_item({ id: keyOf(m, pid, col.id), patch: { title: v } })
                                if (col && row && !col.locked) return void a.set_value({ row: row.id, field: col.id, value: v, page: pid })
                                if (col && !row && v !== '') return void a.add_row({ page: pid, values: { [col.id]: v } })
                                if (col) return
                                if (v === '') delete a[`pages/${pid}/cells/${c}:${r}`]
                                if (v !== '') a[`pages/${pid}/cells/${c}:${r}`] = v
                        },
                        setCol: (id, patch) => void a.set_item({ id: keyOf(m, pid, id), patch: { ...(patch.kind ? { field: patch.kind } : {}), ...(patch.options ? { options: patch.options } : {}), ...(patch.name !== undefined ? { title: patch.name } : {}), ...(patch.width ? { width: patch.width } : {}) } }),
                        addRow: () => void a.add_row({ page: pid }),
                        removeRow: (r) => {
                                const row = data()[r - 2]
                                if (row) void a.remove_row({ row: row.id, page: pid })
                        },
                        addCol: () => void a.add_field({ field: 'text' }),
                        removeCol: (c) => {
                                const col = at(c)
                                if (col) void a.remove_field({ field: col.id, page: pid })
                        },
                }
        }
        const Modal = () => <RowModal sections={(pid) => m.sections(pid)} />
        const Input = ({ pid, rid }: { pid: string; rid: string }) => <RowInput pid={pid} rid={rid} sections={(p) => m.sections(p)} />
        return { ai, f, rowed, query, listed, visibleCols, sheet, FieldView, FieldBar, RowContext, Card, Cards, Kanban, Pinned, RowInput: Input, RowModal: Modal }
}
export type FormShell = ReturnType<typeof shell>
