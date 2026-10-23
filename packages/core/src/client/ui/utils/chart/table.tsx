import { bodySize, headSize, rowPitch, theme } from './const'
import { textWidth } from './utils/scale'
import type { TableSpec } from './types'
export const tableHeight = (t: TableSpec): number => rowPitch * (t.rows.length + 1) + (t.note ? 24 : 8)
const colWidths = (t: TableSpec, width: number): number[] => {
        const n = Math.max(1, t.head.length)
        const want = t.head.map((h, c) => Math.max(textWidth(h, headSize), ...t.rows.map((r) => textWidth(r[c] ?? '', bodySize))) + 16)
        const total = want.reduce((a, b) => a + b, 0)
        if (total <= width) return want.map((w) => w + (width - total) / n)
        return want.map((w) => (w / total) * width)
}
export const TableSvg = ({ t, x = 0, y = 0, width }: { t: TableSpec; x?: number; y?: number; width: number }) => {
        const widths = colWidths(t, width)
        const aligns = t.aligns ?? t.head.map((_, c) => (c === 0 ? 'left' : 'right'))
        const xs = widths.map((_, c) => widths.slice(0, c).reduce((a, b) => a + b, 0))
        const cellX = (c: number) => (aligns[c] === 'right' ? xs[c] + widths[c] - 8 : aligns[c] === 'center' ? xs[c] + widths[c] / 2 : xs[c] + 8)
        const anchor = (c: number) => (aligns[c] === 'right' ? 'end' : aligns[c] === 'center' ? 'middle' : 'start')
        const bold = new Set(t.bold ?? [])
        const last = t.rows.length - 1
        return (
                <g transform={`translate(${x},${y})`} fontFamily={theme.font}>
                        {t.head.map((h, c) => (
                                <text key={c} x={cellX(c)} y={rowPitch - 10} fontSize={headSize} fill={theme.mute} textAnchor={anchor(c)}>
                                        {h}
                                </text>
                        ))}
                        <line x1={0} x2={width} y1={rowPitch} y2={rowPitch} stroke={theme.ink} strokeWidth={1.5} />
                        {t.rows.map((r, i) => {
                                const top = rowPitch * (i + 1)
                                const isTotal = !!t.total && i === last
                                const isBold = bold.has(i) || isTotal
                                return (
                                        <g key={i}>
                                                {bold.has(i) && !isTotal && <rect x={0} y={top} width={width} height={rowPitch} fill={theme.band} />}
                                                {r.map((v, c) => (
                                                        <text key={c} x={cellX(c)} y={top + rowPitch - 9} fontSize={bodySize} fill={theme.body} fontWeight={isBold ? 700 : 400} textAnchor={anchor(c)}>
                                                                {v}
                                                        </text>
                                                ))}
                                                <line x1={0} x2={width} y1={top + rowPitch} y2={top + rowPitch} stroke={isTotal || i === last - 1 ? theme.body : theme.grid} strokeWidth={1} />
                                        </g>
                                )
                        })}
                        {t.note && (
                                <text x={0} y={rowPitch * (t.rows.length + 1) + 18} fontSize={10.5} fill={theme.mute}>
                                        {t.note}
                                </text>
                        )}
                </g>
        )
}
