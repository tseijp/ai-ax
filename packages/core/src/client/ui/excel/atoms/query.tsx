import { Chip, check } from '../../utils/atoms'
import { blankLabel, colLabel, groupLabel, noColsLabel, noValuesLabel, rowLabel, sortLabel } from '../const'
import { arrowDownward, arrowUpward } from '../icons'
import type { Item } from '../../utils/atoms'
import type { ColDef, QueryProps } from '../types'
export interface PickProps extends QueryProps {
        act: (name: string, input?: any) => void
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
export const RowPick = ({ col, val, act, ...props }: PickProps & { col: string; val: string }) => <TwoStep {...props} id="excel:row" label={rowLabel} col={col} val={val} run={(c, value) => act('set_filter', { col: c, value })} clear={() => act('set_filter', { col: '', value: '' })} />
export const GroupPick = ({ col, val, act, ...props }: PickProps & { col: string; val: string }) => <TwoStep {...props} id="excel:group" label={groupLabel} col={col} val={val} run={(c, value) => act('set_group', { col: c, value })} clear={() => act('set_group', { col: '' })} />
export const ColPick = ({ cols, flip, menu, picked, act }: PickProps & { picked: string[] }) => {
        const names = picked.map((id) => cols.find((c) => c.id === id)?.name ?? id)
        const label = names.length === 0 ? colLabel : names.length <= 2 ? names.join('/') : `${names.slice(0, 2).join('/')} +${names.length - 2}`
        const items: Item[] = cols.length ? cols.map((c) => ({ id: c.id, label: c.name || c.id, icon: picked.includes(c.id) ? check : undefined })) : empty(noColsLabel)
        const toggle = (m: Item) => act('set_shown', { cols: picked.includes(m.id) ? picked.filter((x) => x !== m.id) : [...picked, m.id] })
        return <Chip label={label} on={picked.length > 0} open={menu === 'excel:col'} flip={flip('excel:col')} items={items} pick={toggle} clear={() => act('set_shown', { cols: [] })} />
}
export const SortPick = ({ cols, flip, menu, close, col, dir, act }: PickProps & { col: string; dir: string }) => {
        const found = cols.find((c) => c.id === col)
        const tail = col ? (dir === 'desc' ? arrowDownward : arrowUpward) : undefined
        const items = colItems(cols).map((m) => (m.id === col ? { ...m, tail: dir === 'desc' ? arrowUpward : arrowDownward } : m))
        return <Chip label={col ? (found?.name ?? col) : sortLabel} on={!!col} open={menu === 'excel:sort'} flip={flip('excel:sort')} items={items} value={col} pick={(m) => (close(), act('set_sort', { col: m.id }))} clear={() => act('set_sort', { col: '', dir: 'asc' })} tail={tail} />
}
