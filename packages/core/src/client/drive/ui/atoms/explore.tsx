import { useClient } from '../../../share/react'
import { grid } from '../const'
import { chips, emptyLabel, updatedMenu, userMenu, views } from '../const'
import { useShell } from '../context'
import { kindsOf } from '../utils/nav'
import { kindMenu } from '../utils/rows'
import { Strip } from './band'
import { ItemCard } from './card'
import { Chips } from './chips'
import { ListView } from './list'
import { chipRows, extsOf, suggestRows } from '../../utils/filter'
import { modeRows, orderRows } from '../../utils/tree'
import type { Entry } from '../../types'
const Suggest = ({ files, folder }: { files: Entry[]; folder: string }) => {
        const items = suggestRows(files, folder)
        if (items.length === 0) return null
        return (
                <Strip count={items.length} min={grid.suggest} cls="shrink-0 pt-3">
                        {items.map((e) => (
                                <ItemCard key={e.id} e={e} sm zone="suggest" />
                        ))}
                </Strip>
        )
}
const FilterRow = ({ base }: { base: Entry[] }) => {
        const { ui, spec } = useShell()
        const { display, filters, query } = useClient(ui.ai)
        const menus = { kind: kindMenu(spec.kinds), user: userMenu, updated: updatedMenu, ext: extsOf(base).map((x) => ({ id: x, label: `.${x}` })) }
        return <Chips chips={chips} values={filters} menus={menus} set={ui.filter} view={{ items: views, value: display, pick: ui.display }} search={{ value: query, set: ui.search }} />
}
export const Explore = () => {
        const { ui, spec } = useShell()
        const { mode, folder, display, filters, query } = useClient(ui.ai)
        const files = ui.ai.scan('files/') as Entry[]
        const base = modeRows(files, mode, folder, kindsOf(spec.links, mode))
        const rows = orderRows(chipRows(base, filters, query), mode)
        return (
                <div className="flex flex-1 flex-col px-4 pb-10 md:pl-7 md:pr-9">
                        {mode === '' && <Suggest files={files} folder={folder} />}
                        <FilterRow base={base} />
                        {display === 'list' && <ListView rows={rows} />}
                        {display === 'item' && (
                                <div className="mt-3 grid gap-3" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${grid.suggest}px, 1fr))` }}>
                                        {rows.map((e) => (
                                                <ItemCard key={e.id} e={e} zone="item" />
                                        ))}
                                </div>
                        )}
                        {rows.length === 0 && <p className="pt-8 text-mute">{emptyLabel}</p>}
                </div>
        )
}
