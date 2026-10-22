import { useClient } from '../../react'
import { Chip, Clear, Drop, Icon, arrowDropDown, check, chipOff, chipOn } from '../../atoms'
import { blankLabel } from '../../kind'
import { colLabel, groupLabel, noColsLabel, noValuesLabel, rowLabel, sortLabel } from '../const'
import { arrowDownward, arrowUpward } from '../icons'
import { ctx } from '../context'
import type { Item } from '../../atoms'
import type { ColDef } from '../../kind'
export interface QueryProps {
        cols: ColDef[]
        values: (col: string) => string[]
        flip: (id: string) => (e: any) => void
        menu: string
        close: () => void
}
const empty = (label: string): Item[] => [{ id: '', label, disabled: true }]
const colItems = (cols: ColDef[]): Item[] => (cols.length ? cols.map((c) => ({ id: c.id, label: c.name || c.id })) : empty(noColsLabel))
const valueItems = (vals: string[]): Item[] => (vals.length ? [{ id: '', label: blankLabel }, ...vals.map((v) => ({ id: v, label: v }))] : empty(noValuesLabel))
const stepOf = (menu: string, head: string) => (menu.startsWith(`${head}:`) ? menu.slice(head.length + 1) : '')
const TwoStep = ({ id, label, cols, values, flip, menu, close, col, val, run, clear }: QueryProps & { id: string; label: string; col: string; val: string; run: (col: string, value: string) => void; clear: () => void }) => {
        const name = cols.find((c) => c.id === col)?.name ?? col
        const step = stepOf(menu, id)
        const items = step ? valueItems(values(step)) : colItems(cols)
        const pick = (m: Item) => (step ? (close(), run(step, m.id)) : flip(`${id}:${m.id}`)({ stopPropagation() {} }))
        return <Chip label={col ? `${name}: ${val || blankLabel}` : label} on={!!col} open={menu === id || step !== ''} flip={flip(id)} items={items} value={step ? (col === step ? val : undefined) : col} pick={pick} clear={clear} />
}
export const RowPick = (props: QueryProps) => {
        const ai = ctx.ai
        const { filterCol, filterVal } = useClient(ai)
        return <TwoStep {...props} id="excel:row" label={rowLabel} col={filterCol} val={filterVal} run={(col, value) => void ai.set_filter({ col, value })} clear={() => void ai.set_filter({ col: '', value: '' })} />
}
export const GroupPick = (props: QueryProps) => {
        const ai = ctx.ai
        const { group, groupVal } = useClient(ai)
        return <TwoStep {...props} id="excel:group" label={groupLabel} col={group} val={groupVal} run={(col, value) => void ai.set_group({ col, value })} clear={() => void ai.set_group({ col: '' })} />
}
export const ColPick = ({ cols, flip, menu }: QueryProps) => {
        const ai = ctx.ai
        const picked: string[] = useClient(ai).shown ?? []
        const names = picked.map((id) => cols.find((c) => c.id === id)?.name ?? id)
        const label = names.length === 0 ? colLabel : names.length <= 2 ? names.join('/') : `${names.slice(0, 2).join('/')} +${names.length - 2}`
        const items: Item[] = cols.length ? cols.map((c) => ({ id: c.id, label: c.name || c.id, icon: picked.includes(c.id) ? check : undefined })) : empty(noColsLabel)
        const toggle = (m: Item) => void ai.set_shown({ cols: picked.includes(m.id) ? picked.filter((x) => x !== m.id) : [...picked, m.id] })
        return <Chip label={label} on={picked.length > 0} open={menu === 'excel:col'} flip={flip('excel:col')} items={items} pick={toggle} clear={() => void ai.set_shown({ cols: [] })} />
}
export const SortPick = ({ cols, flip, menu, close }: QueryProps) => {
        const ai = ctx.ai
        const { sortCol, sortDir } = useClient(ai)
        const col = cols.find((c) => c.id === sortCol)
        return (
                <div className="relative flex items-center">
                        <button onClick={sortCol ? () => void ai.set_sort({ col: sortCol }) : flip('excel:sort')} className={sortCol ? chipOn : chipOff}>
                                {sortCol && <Icon name={check} size={14} />}
                                {sortCol ? (col?.name ?? sortCol) : sortLabel}
                                <Icon name={sortCol ? (sortDir === 'desc' ? arrowDownward : arrowUpward) : arrowDropDown} size={sortCol ? 16 : 18} />
                        </button>
                        {sortCol && <Clear run={() => void ai.set_sort({ col: '', dir: 'asc' })} />}
                        {menu === 'excel:sort' && <Drop align="left" cls="w-56" items={colItems(cols)} value={sortCol} pick={(m) => (close(), void ai.set_sort({ col: m.id }))} check={check} />}
                </div>
        )
}
