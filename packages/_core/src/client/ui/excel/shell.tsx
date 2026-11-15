import { useClient } from '../utils/client'
import { Grid as GridView } from './atoms/grid'
import { ColPick as ColPickView, GroupPick as GroupPickView, RowPick as RowPickView, SortPick as SortPickView } from './atoms/query'
import { COLS, csvAccept, letters } from './const'
import { laneEnd, lanesOf, readCell } from './utils/lanes'
import { queryOf } from './utils/values'
import { fromCsv, toCsv } from './utils/csv'
import { download, pickFiles } from '../utils/atoms'
import type { QueryProps, Sheet } from './types'
export const shell = (ai: any, sheet: (a: any) => Sheet, name: () => string = () => 'table') => {
        ai.override('import_csv', async (_i: any, _n: any, a: any) => {
                const [file] = await pickFiles(csvAccept)
                if (!file) return 'canceled'
                const grid = fromCsv(await file.text())
                await a.set_cells({ col: 'A', row: 1, values: grid })
                return `imported ${grid.length} rows`
        }).override('export_csv', (_i: any, _n: any, a: any) => {
                const s = sheet(a)
                const lanes = lanesOf(s.cols())
                const width = Math.max(laneEnd(lanes), COLS)
                const grid = Array.from({ length: s.rows() + 1 }, (_, i) => letters.slice(0, width).map((_l, c) => readCell(s, lanes, c, i + 1)))
                const trimmed = grid.map((line) =>
                        line.slice(
                                0,
                                Math.max(
                                        1,
                                        line.reduce((n, v, i) => (v !== '' ? i + 1 : n), 0),
                                ),
                        ),
                )
                download(`${name()}.csv`, toCsv(trimmed))
                return `exported ${s.rows()} rows`
        })
        const act = (action: string, input: any = {}) => void ai[action](input)
        const Grid = ({ sheet: s, chart, onChart }: { sheet: Sheet; chart?: boolean; onChart?: () => void }) => {
                const { sel, editing, shellMenu } = useClient(ai)
                return <GridView sheet={s} sel={sel} editing={editing} menu={shellMenu} act={act} chart={chart} onChart={onChart} />
        }
        const RowPick = (props: QueryProps) => {
                const q = queryOf(useClient(ai))
                return <RowPickView {...props} col={q.filterCol} val={q.filterVal} act={act} />
        }
        const GroupPick = (props: QueryProps) => {
                const q = queryOf(useClient(ai))
                return <GroupPickView {...props} col={q.group} val={q.groupVal} act={act} />
        }
        const ColPick = (props: QueryProps) => <ColPickView {...props} picked={queryOf(useClient(ai)).shown} act={act} />
        const SortPick = (props: QueryProps) => {
                const q = queryOf(useClient(ai))
                return <SortPickView {...props} col={q.sortCol} dir={q.sortDir} act={act} />
        }
        return { ai, Grid, RowPick, GroupPick, ColPick, SortPick }
}
export type ExcelShell = ReturnType<typeof shell>
