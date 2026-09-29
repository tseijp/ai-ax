import { Drop } from '../../share/client'
import { Icon } from '../../share/icon'
import { icons } from '../icons'
import type { ReactNode } from 'react'
import type { Item } from '../../share/types'
export interface ChipDef {
        id: string
        label: string
        fixed?: boolean
}
export interface ChipsProps {
        chips: ChipDef[]
        values: Record<string, string>
        menus: Record<string, Item[]>
        menu: string
        flip: (id: string) => (e: any) => void
        pick: (chip: string, value: string) => (m: Item) => void
        clear: (chip: string) => (e: any) => void
        lead?: ReactNode
        view?: { items: { id: string; icon: string }[]; value: string; pick: (id: string) => void }
        search?: { value: string; set: (value: string) => void; placeholder: string }
}
const Search = ({ cls, search }: { cls: string; search: NonNullable<ChipsProps['search']> }) => (
        <label className={`h-8 items-center gap-2 rounded-lg border border-edge px-2 ${cls}`}>
                <Icon name={icons.searchIcon} size={18} className="text-mute" />
                <input value={search.value} onChange={(e) => search.set(e.target.value)} placeholder={search.placeholder} className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-xs placeholder:text-mute" />
        </label>
)
const Views = ({ view }: { view: NonNullable<ChipsProps['view']> }) => (
        <div className="ml-auto flex h-8 shrink-0 overflow-hidden rounded-full border border-edge">
                {view.items.map((v, i) => (
                        <button key={v.id} onClick={() => view.pick(v.id)} className={`flex w-14 cursor-pointer items-center justify-center gap-1 ${i > 0 ? 'border-l border-edge' : ''} ${view.value === v.id ? 'bg-band text-ink' : 'text-mute hover:bg-pale'}`}>
                                {view.value === v.id && <Icon name={icons.check} size={14} />}
                                <Icon name={v.icon} size={18} />
                        </button>
                ))}
        </div>
)
export const Chips = ({ chips, values, menus, menu, flip, pick, clear, lead, view, search }: ChipsProps) => (
        <div className="shrink-0 pt-3">
                {search && <Search cls="flex md:hidden" search={search} />}
                <div className="mt-3 flex flex-wrap items-center gap-2 md:mt-0">
                        {lead}
                        {chips.map((chip) => {
                                const value = values[chip.id] ?? ''
                                const items = menus[chip.id] ?? []
                                const label = value === '' ? chip.label : (items.find((m) => m.id === value)?.label ?? value)
                                const idle = value === '' || chip.fixed
                                return (
                                        <div key={chip.id} className="relative flex items-center">
                                                <button onClick={flip(chip.id)} className={`flex h-8 cursor-pointer items-center gap-1 rounded-lg px-3 text-[12px] ${idle ? 'border border-edge text-mute hover:bg-pale' : 'bg-band text-ink'}`}>
                                                        {label}
                                                        <Icon name={icons.arrowDropDown} size={18} />
                                                </button>
                                                {!idle && (
                                                        <button onClick={clear(chip.id)} className="ml-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-mute hover:bg-band">
                                                                <Icon name={icons.closeIcon} size={16} />
                                                        </button>
                                                )}
                                                {menu === chip.id && <Drop align="left" cls="w-56" items={items} value={value} pick={pick(chip.id, value)} check={icons.check} />}
                                        </div>
                                )
                        })}
                        {view && <Views view={view} />}
                        {search && <Search cls="ml-auto hidden w-64 md:flex" search={search} />}
                </div>
        </div>
)
