import { Drop } from './drop'
import { Icon, stop } from './icon'
import { add, arrowDropDown, check, closeIcon, remove } from './utils/icons'
import type { Item } from './types'
export const chipOn = 'flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-band pl-3 pr-1.5 text-[12px] text-ink'
export const chipOff = 'flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-edge pl-3 pr-1.5 text-[12px] text-mute hover:bg-pale'
export const windowOf = <T extends { id: string }>(list: T[], cur: string, size = 3): T[] => {
        if (list.length <= size) return list
        const at = Math.max(
                0,
                list.findIndex((p) => p.id === cur),
        )
        const start = Math.max(0, Math.min(at - 1, list.length - size))
        return list.slice(start, start + size)
}
export const Clear = ({ run }: { run: () => void }) => (
        <button onClick={(e) => (stop(e), run())} className="ml-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-mute hover:bg-band">
                <Icon name={closeIcon} size={16} />
        </button>
)
export interface ChipProps {
        label: string
        on: boolean
        open: boolean
        flip: (e: any) => void
        items: Item[]
        value?: string
        pick: (m: Item) => void
        clear?: () => void
        caret?: boolean
        tail?: string
        cls?: string
}
export const Chip = ({ label, on, open, flip, items, value, pick, clear, caret = true, tail, cls = 'w-56' }: ChipProps) => (
        <div className="relative flex items-center">
                <button onClick={flip} className={on ? chipOn : chipOff}>
                        {on && <Icon name={check} size={14} />}
                        {label}
                        {tail && <Icon name={tail} size={16} />}
                        {!tail && caret && <Icon name={arrowDropDown} size={18} />}
                </button>
                {on && clear && <Clear run={clear} />}
                {open && <Drop align="left" cls={cls} items={items} value={value} pick={pick} check={check} />}
        </div>
)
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
                        {clear && <Clear run={clear} />}
                </div>
        )
}
export const Stepper = ({ value, label, min, max, open, flip, items, set }: { value: number; label: string; min: number; max: number; open: boolean; flip: (e: any) => void; items: Item[]; set: (v: number) => void }) => {
        const btn = 'flex h-full w-7 items-center justify-center text-mute hover:bg-pale disabled:pointer-events-none disabled:opacity-40'
        return (
                <div className="relative flex h-8 items-center overflow-visible rounded-lg border border-edge">
                        <button disabled={value <= min} onClick={() => set(value - 1)} className={btn}>
                                <Icon name={remove} size={18} />
                        </button>
                        <button onClick={flip} className="h-full border-x border-edge px-2 text-[12px] hover:bg-pale">
                                {label}
                        </button>
                        <button disabled={value >= max} onClick={() => set(value + 1)} className={btn}>
                                <Icon name={add} size={18} />
                        </button>
                        {open && <Drop align="left" cls="w-40" items={items} value={String(value)} pick={(m) => set(Number(m.id))} check={check} />}
                </div>
        )
}
