import { ctx } from './context'
import { Grid } from './ui/grid'
import { ColPick, GroupPick, RowPick, SortPick } from './ui/query'
import { COLS, csvAccept, letters } from './const'
import { download, fromCsv, pickFile, toCsv } from './utils'
import type { Sheet } from './types'
export const shell = (ai: any, sheet: (a: any) => Sheet, name: () => string = () => 'table') => {
        ctx.ai = ai
        ai.override('import_csv', async (_i: any, _n: any, a: any) => {
                const file = await pickFile(csvAccept)
                if (!file) return 'canceled'
                const grid = fromCsv(await file.text())
                await a.set_cells({ col: 'A', row: 1, values: grid })
                return `imported ${grid.length} rows`
        }).override('export_csv', (_i: any, _n: any, a: any) => {
                const s = sheet(a)
                const rows = s.rows() + (s.head?.() ?? 1)
                const grid = Array.from({ length: rows }, (_, r) => letters.map((_l, c) => s.get(c, r + 1)))
                const trimmed = grid.map((line) => line.slice(0, Math.max(1, line.reduce((n, v, i) => (v !== '' ? i + 1 : n), 0))))
                download(`${name()}.csv`, toCsv(trimmed))
                return `exported ${rows} rows`
        })
        return { ai, Grid, RowPick, ColPick, SortPick, GroupPick, letters, COLS }
}
export type ExcelShell = ReturnType<typeof shell>
