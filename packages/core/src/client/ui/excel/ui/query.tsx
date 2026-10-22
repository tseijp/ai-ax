import { useClient } from '../../react'
import { Drop, Icon } from '../../atoms'
import { colLabel, groupLabel, noColsLabel, noValuesLabel, rowLabel, sortLabel } from '../const'
import { arrowDownward, arrowDropDown, arrowUpward, check, closeIcon } from '../icons'
import { ctx } from '../context'
import type { Item } from '../../atoms'
import type { ColDef } from '../types'
export interface QueryProps {
        cols: ColDef[]
        values: (col: string) => string[]
        flip: (id: string) => (e: any) => void
        menu: string
        close: () => void
}
const on = 'flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-band pl-3 pr-1.5 text-[12px] text-ink'
const off = 'flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-edge pl-3 pr-1.5 text-[12px] text-mute hover:bg-pale'
const empty = (label: string): Item[] => [{ id: '', label, disabled: true }]
const colItems = (cols: ColDef[]): Item[] => (cols.length ? cols.map((c) => ({ id: c.id, label: c.name || c.id })) : empty(noColsLabel))
const Clear = ({ run }: { run: () => void }) => (
        <button onClick={(e) => (e.stopPropagation(), run())} className="ml-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-mute hover:bg-band">
                <Icon name={closeIcon} size={16} />
        </button>
)
export const RowPick = ({ cols, values, flip, menu, close }: QueryProps) => {
        const ai = ctx.ai
        const { filterCol, filterVal } = useClient(ai)
        const col = cols.find((c) => c.id === filterCol)
        const step = menu.startsWith('excel:row:') ? menu.slice('excel:row:'.length) : ''
        const vals = step ? values(step) : []
        const valueItems: Item[] = vals.length ? [{ id: '', label: '（空白）' }, ...vals.map((v) => ({ id: v, label: v }))] : empty(noValuesLabel)
        return (
                <div className="relative flex items-center">
                        <button onClick={flip('excel:row')} className={filterCol ? on : off}>
                                {filterCol && <Icon name={check} size={14} />}
                                {filterCol ? `${col?.name ?? filterCol}: ${filterVal || '（空白）'}` : rowLabel}
                                <Icon name={arrowDropDown} size={18} />
                        </button>
                        {filterCol && <Clear run={() => void ai.set_filter({ col: '', value: '' })} />}
                        {menu === 'excel:row' && <Drop align="left" cls="w-56" items={colItems(cols)} value={filterCol} pick={(m) => flip(`excel:row:${m.id}`)({ stopPropagation() {} })} check={check} />}
                        {step !== '' && <Drop align="left" cls="w-56" items={valueItems} value={filterCol === step ? filterVal : undefined} pick={(m) => (close(), void ai.set_filter({ col: step, value: m.id }))} check={check} />}
                </div>
        )
}
export const ColPick = ({ cols, flip, menu }: QueryProps) => {
        const ai = ctx.ai
        const picked: string[] = useClient(ai).shown ?? []
        const items: Item[] = cols.length ? cols.map((c) => ({ id: c.id, label: c.name || c.id, icon: picked.includes(c.id) ? check : undefined })) : empty(noColsLabel)
        const toggle = (m: Item) => void ai.set_shown({ cols: picked.includes(m.id) ? picked.filter((x) => x !== m.id) : [...picked, m.id] })
        return (
                <div className="relative flex items-center">
                        <button onClick={flip('excel:col')} className={picked.length ? on : off}>
                                {picked.length ? `${colLabel} ${picked.length}` : colLabel}
                                <Icon name={arrowDropDown} size={18} />
                        </button>
                        {picked.length > 0 && <Clear run={() => void ai.set_shown({ cols: [] })} />}
                        {menu === 'excel:col' && <Drop align="left" cls="w-56" items={items} pick={toggle} />}
                </div>
        )
}
export const SortPick = ({ cols, flip, menu, close }: QueryProps) => {
        const ai = ctx.ai
        const { sortCol, sortDir } = useClient(ai)
        const col = cols.find((c) => c.id === sortCol)
        return (
                <div className="relative flex items-center">
                        <button onClick={flip('excel:sort')} className={sortCol ? on : off}>
                                {sortCol && <Icon name={check} size={14} />}
                                {sortCol ? (col?.name ?? sortCol) : sortLabel}
                                {sortCol ? <Icon name={sortDir === 'desc' ? arrowDownward : arrowUpward} size={16} /> : <Icon name={arrowDropDown} size={18} />}
                        </button>
                        {sortCol && <Clear run={() => void ai.set_sort({ col: '', dir: 'asc' })} />}
                        {menu === 'excel:sort' && <Drop align="left" cls="w-56" items={colItems(cols)} value={sortCol} pick={(m) => (close(), void ai.set_sort({ col: m.id }))} check={check} />}
                </div>
        )
}
export const GroupPick = ({ cols, flip, menu, close }: QueryProps) => {
        const ai = ctx.ai
        const group = useClient(ai).group
        const col = cols.find((c) => c.id === group)
        const items = cols.filter((c) => c.kind === 'select' || c.kind === 'radio' || c.kind === 'check')
        return (
                <div className="relative flex items-center">
                        <button onClick={flip('excel:group')} className={group ? on : off}>
                                {group && <Icon name={check} size={14} />}
                                {group ? (col?.name ?? group) : groupLabel}
                                <Icon name={arrowDropDown} size={18} />
                        </button>
                        {group && <Clear run={() => void ai.set_group({ col: '' })} />}
                        {menu === 'excel:group' && <Drop align="left" cls="w-56" items={colItems(items)} value={group} pick={(m) => (close(), void ai.set_group({ col: m.id }))} check={check} />}
                </div>
        )
}
