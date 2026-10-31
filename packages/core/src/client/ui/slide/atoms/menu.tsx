import { useClient } from '../../utils/client'
import { Chip, Icon, Stepper, Tabs } from '../../utils/atoms'
import { devices, noPageLabel, noRowLabel, orderLabel, orderMenu, pickAll, rowLabel } from '../const'
import type { Item } from '../../utils/atoms'
import type { PageEntry } from '../types'
export interface PickProps {
        flip: (id: string) => (e: any) => void
        menu: string
        close: () => void
        all?: string
}
import type { Scope } from './context'
export const createMenu = (scope: Scope, parts: any) => {
        const { ai, m, input } = scope
        const colItems: Item[] = Array.from({ length: 12 }, (_, i) => ({ id: String(i + 1), label: `${i + 1} 列` }))
        const PagePick = ({ flip, menu, close, all = pickAll }: PickProps) => {
                const { pick, page } = useClient(ai)
                const pages: PageEntry[] = m.pages().filter((p) => !p.trashed)
                const items: Item[] = pages.length ? pages.map((p) => ({ id: p.id, label: p.name })) : [{ id: '', label: noPageLabel, disabled: true }]
                if (pick) return <Tabs pages={pages} current={page} pick={(id) => void ai.pick_page({ id })} clear={() => void ai.pick_page({ id: '' })} />
                return (
                        <div className="hidden md:flex">
                                <Chip label={all} on={false} open={menu === 'slide:pick'} flip={flip('slide:pick')} items={items} value={page} pick={(m) => (close(), void ai.pick_page({ id: m.id }))} />
                        </div>
                )
        }
        const RowsPick = ({ flip, menu, close }: PickProps) => {
                const { pick, row } = useClient(ai)
                if (!pick) return null
                const rows = input.rows?.(pick) ?? []
                const cur = rows.find((r) => r.id === row)
                const items: Item[] = rows.length ? rows.map((r) => ({ id: r.id, label: r.name })) : [{ id: '', label: noRowLabel, disabled: true }]
                return <Chip label={cur ? cur.name : rowLabel} on={!!cur} open={menu === 'slide:row'} flip={flip('slide:row')} items={items} value={row} pick={(m) => (close(), input.onRow?.(pick, m.id))} clear={() => input.onRow?.(pick, '')} />
        }
        const ColsPick = ({ flip, menu, close }: PickProps) => {
                const cols = useClient(ai).cols || 12
                return <Stepper value={cols} label={String(cols)} min={1} max={12} open={menu === 'slide:cols'} flip={flip('slide:cols')} items={colItems} set={(n) => (close(), void ai.set_cols({ cols: n }))} />
        }
        const OrderPick = ({ flip, menu, close }: PickProps) => {
                const { pick, order } = useClient(ai)
                const many = m.pages().filter((p) => !p.trashed).length > 1
                const off = !!pick || !many
                const cur = order === 'tree' ? undefined : orderMenu.find((o) => o.id === order)
                if (off)
                        return (
                                <div className="hidden md:flex opacity-40">
                                        <Chip label={cur?.label ?? orderLabel} on={false} open={false} flip={() => {}} items={[]} pick={() => {}} />
                                </div>
                        )
                return (
                        <div className="hidden md:flex">
                                <Chip label={cur?.label ?? orderLabel} on={!!cur} open={menu === 'slide:order'} flip={flip('slide:order')} items={orderMenu} value={order} pick={(m) => (close(), void ai.set_order({ order: m.id }))} clear={() => void ai.set_order({ order: 'tree' })} />
                        </div>
                )
        }
        const DevicePick = ({ pick, value }: { pick?: (cols: number) => void; value?: number }) => {
                const cols = useClient(ai).cols || 12
                const cur = value ?? cols
                const run = pick ?? ((n: number) => void ai.set_cols({ cols: n }))
                return (
                        <>
                                {devices.map((d) => (
                                        <button key={d.id} title={d.label} className={'flex size-9 items-center justify-center rounded-full ' + (cur === d.cols ? 'bg-white/20' : 'opacity-70 hover:opacity-100')} onClick={() => run(d.cols)}>
                                                <Icon name={d.icon} size={20} />
                                        </button>
                                ))}
                        </>
                )
        }
        return { PagePick, RowsPick, ColsPick, OrderPick, DevicePick }
}
