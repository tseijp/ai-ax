import { useClient } from '../../utils/client'
import { Chip, check } from '../../utils/atoms'
import { blankLabel, colLabel, groupLabel, noColsLabel, noValuesLabel, rowLabel, sortLabel } from '../const'
import { arrowDownward, arrowUpward } from '../icons'
import type { Item } from '../../utils/atoms'
import type { ColDef, QueryProps } from '../types'
import type { Scope } from '../context'
export const createQuery = (scope: Scope, _parts: any) => {
        const { ai } = scope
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
        const RowPick = (props: QueryProps) => {
                const { filterCol, filterVal } = useClient(ai)
                return <TwoStep {...props} id="excel:row" label={rowLabel} col={filterCol} val={filterVal} run={(col, value) => void ai.set_filter({ col, value })} clear={() => void ai.set_filter({ col: '', value: '' })} />
        }
        const GroupPick = (props: QueryProps) => {
                const { group, groupVal } = useClient(ai)
                return <TwoStep {...props} id="excel:group" label={groupLabel} col={group} val={groupVal} run={(col, value) => void ai.set_group({ col, value })} clear={() => void ai.set_group({ col: '' })} />
        }
        const ColPick = ({ cols, flip, menu }: QueryProps) => {
                const picked: string[] = useClient(ai).shown ?? []
                const names = picked.map((id) => cols.find((c) => c.id === id)?.name ?? id)
                const label = names.length === 0 ? colLabel : names.length <= 2 ? names.join('/') : `${names.slice(0, 2).join('/')} +${names.length - 2}`
                const items: Item[] = cols.length ? cols.map((c) => ({ id: c.id, label: c.name || c.id, icon: picked.includes(c.id) ? check : undefined })) : empty(noColsLabel)
                const toggle = (m: Item) => void ai.set_shown({ cols: picked.includes(m.id) ? picked.filter((x) => x !== m.id) : [...picked, m.id] })
                return <Chip label={label} on={picked.length > 0} open={menu === 'excel:col'} flip={flip('excel:col')} items={items} pick={toggle} clear={() => void ai.set_shown({ cols: [] })} />
        }
        const SortPick = ({ cols, flip, menu, close }: QueryProps) => {
                const { sortCol, sortDir } = useClient(ai)
                const col = cols.find((c) => c.id === sortCol)
                if (sortCol) return <Chip label={col?.name ?? sortCol} on open={false} flip={() => void ai.set_sort({ col: sortCol })} items={[]} pick={() => {}} clear={() => void ai.set_sort({ col: '', dir: 'asc' })} tail={sortDir === 'desc' ? arrowDownward : arrowUpward} />
                return <Chip label={sortLabel} on={false} open={menu === 'excel:sort'} flip={flip('excel:sort')} items={colItems(cols)} value={sortCol} pick={(m) => (close(), void ai.set_sort({ col: m.id }))} />
        }
        return { RowPick, GroupPick, ColPick, SortPick }
}
