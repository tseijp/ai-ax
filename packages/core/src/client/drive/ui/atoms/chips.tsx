import { useClient } from '../../../share/react'
import { Drop } from '../../../share/atoms/drop'
import { Icon } from '../../../share/atoms/icon'
import { icons } from '../icons'
import { searchLabel } from '../const'
import { useShell } from '../context'
import type { ReactNode } from 'react'
import type { Item } from '../../../share/atoms/types'
import type { ChipDef, SearchBox, ViewSwitch } from '../types'
export interface ChipsProps {
        chips: ChipDef[]
        values: Record<string, string>
        menus: Record<string, Item[]>
        set: (chip: string, value: string) => void
        lead?: ReactNode
        view?: ViewSwitch
        search?: SearchBox
}
const Search = ({ cls, search }: { cls: string; search: SearchBox }) => (
        <label className={`h-8 items-center gap-2 rounded-lg border border-edge px-2 ${cls}`}>
                <Icon name={icons.searchIcon} size={18} className="text-mute" />
                <input value={search.value} onChange={(e) => search.set(e.target.value)} placeholder={search.placeholder ?? searchLabel} className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-xs placeholder:text-mute" />
        </label>
)
const Views = ({ view }: { view: ViewSwitch }) => (
        <div className="flex h-8 shrink-0 overflow-hidden rounded-full border border-edge">
                {view.items.map((v, i) => (
                        <button key={v.id} onClick={() => view.pick(v.id)} className={`flex w-14 cursor-pointer items-center justify-center gap-1 ${i > 0 ? 'border-l border-edge' : ''} ${view.value === v.id ? 'bg-band text-ink' : 'text-mute hover:bg-pale'}`}>
                                {view.value === v.id && <Icon name={icons.check} size={14} />}
                                <Icon name={v.icon} size={18} />
                        </button>
                ))}
        </div>
)
const Chip = ({ chip, value, items, set }: { chip: ChipDef; value: string; items: Item[]; set: ChipsProps['set'] }) => {
        const { ui } = useShell()
        const { shellMenu } = useClient(ui.ai)
        const id = `chip:${chip.id}`
        const label = value === '' ? chip.label : (items.find((m) => m.id === value)?.label ?? value)
        const idle = value === '' || chip.fixed
        const pick = (m: Item) => {
                ui.closeShell()
                set(chip.id, m.id === value && !chip.fixed ? '' : m.id)
        }
        const clear = (e: any) => {
                e.stopPropagation()
                set(chip.id, '')
        }
        return (
                <div className="relative flex items-center">
                        <button onClick={ui.flip(id)} className={`flex h-8 cursor-pointer items-center gap-1 rounded-lg px-3 text-[12px] ${idle ? 'border border-edge text-mute hover:bg-pale' : 'bg-band text-ink'}`}>
                                {label}
                                <Icon name={icons.arrowDropDown} size={18} />
                        </button>
                        {!idle && (
                                <button onClick={clear} className="ml-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-mute hover:bg-band">
                                        <Icon name={icons.closeIcon} size={16} />
                                </button>
                        )}
                        {shellMenu === id && items.length > 0 && <Drop align="left" cls="w-56" items={items} value={value} pick={pick} />}
                </div>
        )
}
export const Chips = ({ chips, values, menus, set, lead, view, search }: ChipsProps) => (
        <div className="shrink-0 pt-3">
                {search && <Search cls="flex md:hidden" search={search} />}
                <div className="mt-3 flex flex-wrap items-center gap-2 md:mt-0">
                        {lead}
                        {chips.map((chip) => (
                                <Chip key={chip.id} chip={chip} value={values[chip.id] ?? ''} items={menus[chip.id] ?? []} set={set} />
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
