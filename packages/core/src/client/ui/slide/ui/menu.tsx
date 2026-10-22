import { useClient } from '../../react'
import { Drop, Icon } from '../../atoms'
import { orderMenu, pickAll, pickLabel } from '../const'
import { add, arrowDropDown, check, closeIcon, remove } from '../icons'
import { sortPages } from './board'
import { ctx } from './context'
import type { Item } from '../../atoms'
import type { PageEntry } from '../types'
export interface PickProps {
        flip: (id: string) => (e: any) => void
        menu: string
        close: () => void
        all?: string
}
const chipOn = 'flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-band pl-3 pr-1.5 text-[12px] text-ink'
const chipOff = 'flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-edge pl-3 pr-1.5 text-[12px] text-mute hover:bg-pale'
export const windowOf = <T extends { id: string }>(list: T[], cur: string, size = 3): T[] => {
        if (list.length <= size) return list
        const at = Math.max(0, list.findIndex((p) => p.id === cur))
        const start = Math.max(0, Math.min(at - 1, list.length - size))
        return list.slice(start, start + size)
}
export const Tabs = ({ pages, current, pick, clear }: { pages: { id: string; name: string }[]; current: string; pick: (id: string) => void; clear?: () => void }) => {
        const shown = windowOf(pages, current)
        return (
                <div className="flex items-center">
                        <div className="flex h-8 items-center overflow-hidden rounded-lg border border-edge bg-pale">
                                {shown[0]?.id !== pages[0]?.id && <span className="px-2 text-[12px] text-mute">…</span>}
                                {shown.map((p) => (
                                        <button key={p.id} onClick={() => pick(p.id)} className={`h-full px-3 text-[12px] ${p.id === current ? 'rounded-lg border border-edge bg-white text-ink' : 'text-mute hover:text-ink'}`}>
                                                {p.name}
                                        </button>
                                ))}
                                {shown[shown.length - 1]?.id !== pages[pages.length - 1]?.id && <span className="px-2 text-[12px] text-mute">…</span>}
                        </div>
                        {clear && (
                                <button onClick={clear} className="ml-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-mute hover:bg-band">
                                        <Icon name={closeIcon} size={16} />
                                </button>
                        )}
                </div>
        )
}
export const PagePick = ({ flip, menu, close, all = pickAll }: PickProps) => {
        const ai = ctx.ai
        const { pick, page } = useClient(ai)
        const pages: PageEntry[] = ctx.m.pages().filter((p) => !p.trashed)
        const items: Item[] = pages.map((p) => ({ id: p.id, label: p.name }))
        const run = (m: Item) => (close(), void ai.pick_page({ id: m.id }))
        if (pick) return <Tabs pages={pages} current={page} pick={(id) => void ai.pick_page({ id })} clear={() => void ai.pick_page({ id: '' })} />
        return (
                <div className="relative hidden items-center md:flex">
                        <button onClick={flip('slide:pick')} className={chipOff}>
                                {all}
                                <Icon name={arrowDropDown} size={18} />
                        </button>
                        {menu === 'slide:pick' && <Drop align="left" cls="w-56" items={items.length ? items : [{ id: '', label: 'ページがありません', disabled: true }]} value={page} pick={run} check={check} />}
                </div>
        )
}
export const ColsPick = ({ flip, menu, close }: PickProps) => {
        const ai = ctx.ai
        const cols = useClient(ai).cols || 12
        const items: Item[] = Array.from({ length: 12 }, (_, i) => ({ id: String(i + 1), label: `${i + 1} 列` }))
        const btn = 'flex h-full w-7 items-center justify-center text-mute hover:bg-pale disabled:pointer-events-none disabled:opacity-40'
        return (
                <div className="relative flex h-8 items-center overflow-visible rounded-lg border border-edge">
                        <button disabled={cols <= 1} onClick={() => void ai.set_cols({ cols: cols - 1 })} className={btn}>
                                <Icon name={remove} size={18} />
                        </button>
                        <button onClick={flip('slide:cols')} className="h-full border-x border-edge px-2 text-[12px] hover:bg-pale">
                                {cols}
                        </button>
                        <button disabled={cols >= 12} onClick={() => void ai.set_cols({ cols: cols + 1 })} className={btn}>
                                <Icon name={add} size={18} />
                        </button>
                        {menu === 'slide:cols' && <Drop align="left" cls="w-40" items={items} value={String(cols)} pick={(m) => (close(), void ai.set_cols({ cols: Number(m.id) }))} check={check} />}
                </div>
        )
}
export const OrderPick = ({ flip, menu, close }: PickProps) => {
        const ai = ctx.ai
        const { pick, order } = useClient(ai)
        const many = ctx.m.pages().filter((p) => !p.trashed).length > 1
        const off = !!pick || !many
        const cur = orderMenu.find((o) => o.id === order)
        return (
                <div className="relative hidden items-center md:flex">
                        <button disabled={off} onClick={flip('slide:order')} className={`${cur && !off ? chipOn : chipOff} disabled:pointer-events-none disabled:opacity-40`}>
                                {cur?.label ?? '並べ替え'}
                                <Icon name={arrowDropDown} size={18} />
                        </button>
                        {menu === 'slide:order' && <Drop align="left" cls="w-56" items={orderMenu} value={order} pick={(m) => (close(), void ai.set_order({ order: m.id }))} check={check} />}
                </div>
        )
}
export const orderedPages = (order: string) => sortPages(ctx.m.pages().filter((p) => !p.trashed), order)
