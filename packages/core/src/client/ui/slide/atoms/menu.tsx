import { useClient } from '../../utils/react'
import { Chip, Stepper, Tabs } from '../../utils/atoms'
import { orderLabel, orderMenu, pickAll } from '../const'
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
        const { ai, m } = scope
        const colItems: Item[] = Array.from({ length: 12 }, (_, i) => ({ id: String(i + 1), label: `${i + 1} 列` }))
        const PagePick = ({ flip, menu, close, all = pickAll }: PickProps) => {
                const { pick, page } = useClient(ai)
                const pages: PageEntry[] = m.pages().filter((p) => !p.trashed)
                const items: Item[] = pages.length ? pages.map((p) => ({ id: p.id, label: p.name })) : [{ id: '', label: 'ページがありません', disabled: true }]
                if (pick) return <Tabs pages={pages} current={page} pick={(id) => void ai.pick_page({ id })} clear={() => void ai.pick_page({ id: '' })} />
                return (
                        <div className="hidden md:flex">
                                <Chip label={all} on={false} open={menu === 'slide:pick'} flip={flip('slide:pick')} items={items} value={page} pick={(m) => (close(), void ai.pick_page({ id: m.id }))} />
                        </div>
                )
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
        return { PagePick, ColsPick, OrderPick }
}
