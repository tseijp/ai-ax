import { Plot } from './plot'
import { TableSvg, tableHeight } from './table'
import { theme } from './const'
import type { ChartData, ChartSpec, TableSpec } from './types'
export * from './const'
export * from './scale'
export { Plot } from './plot'
export { TableSvg, tableHeight } from './table'
export { Defs, fillOf, strokeOf } from './defs'
export type { ChartData, ChartKind, ChartSpec, Paper, Series, TableSpec, Theme } from './types'
export const ChartSvg = ({ spec, data, width = 584, height = 440, className = '' }: { spec: ChartSpec; data: ChartData; width?: number; height?: number; className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${height}`} className={className} style={{ width: '100%', height: 'auto', fontFamily: theme.font }}>
                <Plot spec={spec} data={data} width={width} height={height} />
        </svg>
)
export const TableSheet = ({ t, width = 540, className = '' }: { t: TableSpec; width?: number; className?: string }) => (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${tableHeight(t)}`} className={className} style={{ width: '100%', height: 'auto', fontFamily: theme.font }}>
                <TableSvg t={t} width={width} />
        </svg>
)
export const tableOf = (head: string[], rows: string[][], max = 14): TableSpec => {
        if (rows.length <= max) return { head, rows }
        const keep = rows.slice(0, max - 1)
        return { head, rows: [...keep, head.map((_, c) => (c === 0 ? `… 他 ${rows.length - keep.length} 行` : ''))] }
}
