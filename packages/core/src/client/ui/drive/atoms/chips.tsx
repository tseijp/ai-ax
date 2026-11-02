import { Chip, Icon } from '../../utils/atoms'
import { icons } from '../icons'
import { emptyChip, searchLabel } from '../const'
import type { ReactNode } from 'react'
import type { ChipDef, SearchBox, ViewSwitch } from '../types'
import type { Item } from '../../utils/atoms'
export interface ChipsProps {
        chips: ChipDef[]
        values: Record<string, string>
        menus: Record<string, Item[]>
        set: (chip: string, value: string) => void
        lead?: ReactNode
        view?: ViewSwitch
        search?: SearchBox
        open: string
        flip: (id: string) => (e: any) => void
        close: () => void
}
const Search = ({ cls, search }: { cls: string; search: SearchBox }) => (
        <label className={`h-8 items-center gap-2 rounded-lg border border-edge px-2 text-xs ${cls}`}>
                <Icon name={icons.searchIcon} size={18} className="text-mute" />
                <input value={search.value} onChange={(e) => search.set(e.target.value)} placeholder={search.placeholder ?? searchLabel} className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-xs placeholder:text-mute" />
        </label>
)
const Views = ({ view }: { view: ViewSwitch }) => (
        <div className="-my-0.5 flex h-9 shrink-0 overflow-hidden rounded-full border border-edge">
                {view.items.map((v, i) => (
                        <button key={v.id} onClick={() => view.pick(v.id)} className={`flex w-14 cursor-pointer items-center justify-center gap-1 ${i > 0 ? 'border-l border-edge' : ''} ${view.value === v.id ? 'bg-band text-ink' : 'text-mute hover:bg-pale'}`}>
                                {view.value === v.id && <Icon name={icons.check} size={14} />}
                                <Icon name={v.icon} size={18} />
                        </button>
                ))}
        </div>
)
const Chip_ = ({ chip, value, items, set, open, flip, close }: { chip: ChipDef; value: string; items: Item[] } & Pick<ChipsProps, 'set' | 'open' | 'flip' | 'close'>) => {
        const id = `chip:${chip.id}`
        const label = value === '' ? chip.label : (items.find((m) => m.id === value)?.label ?? value)
        const idle = value === '' || chip.fixed
        const list = items.length ? items : [{ id: '', label: emptyChip, disabled: true }]
        const pick = (m: Item) => {
                close()
                set(chip.id, m.id === value && !chip.fixed ? '' : m.id)
        }
        return <Chip label={label} on={!idle} open={open === id} flip={flip(id)} items={list} value={value} pick={pick} clear={() => set(chip.id, '')} />
}
export const Chips = ({ chips, values, menus, set, lead, view, search, open, flip, close }: ChipsProps) => (
        <div className="shrink-0 pt-7">
                {search && <Search cls="flex md:hidden" search={search} />}
                <div className="mt-3 flex flex-wrap items-center gap-2 md:mt-0">
                        {lead}
                        {chips.map((chip) => (
                                <Chip_ key={chip.id} chip={chip} value={values[chip.id] ?? ''} items={menus[chip.id] ?? []} set={set} open={open} flip={flip} close={close} />
                        ))}
                        {(view || search) && (
                                <div className="ml-auto flex shrink-0 items-center gap-4">
                                        {view && <Views view={view} />}
                                        {search && <Search cls="hidden w-64 md:flex" search={search} />}
                                </div>
                        )}
                </div>
        </div>
)
