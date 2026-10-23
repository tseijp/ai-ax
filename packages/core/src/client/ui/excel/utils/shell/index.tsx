import { ctx } from '../context'
import { Grid } from '../../ui/grid'
import { ColPick, GroupPick, RowPick, SortPick } from '../../ui/query'
import { COLS, csvAccept, letters } from '../../const'
import { laneEnd, lanesOf, readCell } from '../lanes'
import { fromCsv, toCsv } from '../csv'
import { download, pickFiles } from '../../../utils/event'
import type { Sheet } from '../../types'
export const shell = (ai: any, sheet: (a: any) => Sheet, name: () => string = () => 'table') => {
        ctx.ai = ai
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
                const trimmed = grid.map((line) => line.slice(0, Math.max(1, line.reduce((n, v, i) => (v !== '' ? i + 1 : n), 0))))
                download(`${name()}.csv`, toCsv(trimmed))
                return `exported ${s.rows()} rows`
        })
        return { ai, Grid, RowPick, ColPick, SortPick, GroupPick }
}
export type ExcelShell = ReturnType<typeof shell>
