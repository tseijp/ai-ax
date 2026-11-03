import { useClient } from '../utils/client'
import { More } from '../utils/atoms'
import { createForm } from './form'
import { createQuery, createSheet } from './utils/sheet'
import { Field } from './atoms/field'
import { Bar } from './atoms/bar'
import { Card as CardView, Cards as CardsView, Kanban as KanbanView, Pinned as PinnedView } from './atoms/cards'
import { rowMenu, rowName } from './const'
import type { Item } from '../utils/atoms'
import type { ColDef } from '../excel'
import type { FieldProps, FormInput, FormUi, RowEntry } from './types'
export interface CardsProps {
        rows: RowEntry[]
        cols: ColDef[]
        pid: string
        pick: (r: RowEntry) => (m: Item) => void
        context: (id: string) => (e: any) => void
}
export const shell = (ai: any, input: FormInput, ui: FormUi) => {
        const f = createForm(ai, input)
        const { rowed, listed, visibleCols } = createQuery(f)
        const sheet = createSheet(f)
        const rows = (pid: string) => f.alive(pid).map((r, i) => ({ id: r.id, name: f.titleOf(r, pid) || rowName(i + 1) }))
        const FieldView = (p: FieldProps) => {
                useClient(ai)
                const r = p.row ? f.row(p.row, p.pid) : undefined
                const value = r ? f.valueOf(r, { id: p.el.id, kind: p.el.field }, p.pid) : ''
                const set = (v: string) => void ai.set_value({ row: p.row, field: p.el.id, value: v, page: p.pid })
                const draft = (e: any) => {
                        if (p.row !== '' || !p.live) return
                        e.stopPropagation()
                        void ai.add_row({ page: p.pid }).then(() => void ai.set_select({ id: p.itemKey }))
                }
                return <Field {...p} value={value} has={!!r} path={f.richPath(p.row, p.el.id, p.pid)} Rich={ui.Rich} set={set} draft={draft} />
        }
        const FieldBar = ({ v, itemKey }: { v: any; itemKey: string }) => {
                const { fieldMenu, page } = useClient(ai)
                return <Bar v={v} menu={fieldMenu} filled={f.filled(v.id, page)} Format={ui.Format} patch={(p) => void f.input.patch(ai, itemKey, p)} copy={() => void f.input.copy(ai, itemKey)} remove={() => void ai.remove_field({ field: v.id })} openMenu={(id) => void ai.open_field_menu({ id })} />
        }
        const bind = ({ cols, pid, pick, context }: Omit<CardsProps, 'rows'>) => ({
                cols,
                context,
                valueOf: (r: RowEntry, c: ColDef) => f.valueOf(r, c),
                open: (r: RowEntry) => void ai.open_row({ row: r.id, page: r.page ?? pid }),
                pin: (r: RowEntry) => void ai.pin_row({ row: r.id, page: r.page ?? pid }),
                menu: (r: RowEntry) => <More items={rowMenu(r)} pick={pick(r)} open={ui.open(`row:${r.id}`)} flip={ui.flip(`row:${r.id}`)} point={ui.point?.()} cls="flex -m-1" btn="h-7 w-7 hover:bg-band" size={20} />,
        })
        const Card = ({ r, ...p }: Omit<CardsProps, 'rows'> & { r: RowEntry }) => <CardView r={r} {...bind(p)} />
        const Pinned = ({ rows, ...p }: CardsProps) => <PinnedView rows={rows} {...bind(p)} />
        const Cards = ({ rows, ...p }: CardsProps) => <CardsView rows={rows} {...bind(p)} />
        const Kanban = ({ rows, group, active, ...p }: CardsProps & { group: string; active?: string }) => <KanbanView rows={rows} group={group} active={active} move={(r, value) => void ai.set_value({ row: r.id, field: group, value, page: r.page ?? p.pid })} {...bind(p)} />
        return { ai, f, rowed, listed, visibleCols, sheet, rows, FieldView, FieldBar, Card, Pinned, Cards, Kanban }
}
export type FormShell = ReturnType<typeof shell>
