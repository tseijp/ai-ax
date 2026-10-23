import { theme, ticks } from './const'
import { arc, band, fmtTick, maxOf, niceMax, textWidth, tickList } from './utils/scale'
import { Defs, Swatch, dashOf, fillOf, strokeOf } from './defs'
import type { ChartData, ChartSpec } from './types'
export interface PlotProps {
        spec: ChartSpec
        data: ChartData
        width: number
        height: number
        x?: number
        y?: number
}
const PAD = { left: 70, right: 26, top: 60, bottom: 46 }
const Legend = ({ spec, data, x, y, width }: { spec: ChartSpec; data: ChartData; x: number; y: number; width: number }) => {
        if (spec.legend === 'none') return null
        let cur = 0
        const line = spec.kind === 'line'
        return (
                <g transform={`translate(${x},${y})`} fontSize={10.5} fontFamily={theme.font} fill={theme.body}>
                        {data.series.map((s, i) => {
                                const at = cur
                                cur += 11 + 6 + textWidth(s.name, 10.5) + 28
                                if (at > width) return null
                                return (
                                        <g key={s.name} transform={`translate(${at},0)`}>
                                                <Swatch i={i} x={0} y={0} line={line} />
                                                <text x={17} y={10}>{s.name}</text>
                                        </g>
                                )
                        })}
                </g>
        )
}
const Axes = ({ max, w, h, unit, labels, step, bold }: { max: number; w: number; h: number; unit: string; labels: string[]; step: number; bold?: number }) => (
        <g fontFamily={theme.font} fontSize={11}>
                {tickList(max, ticks).map((t) => {
                        const yy = h - (t / max) * h
                        return (
                                <g key={t}>
                                        <line x1={0} x2={w} y1={yy} y2={yy} stroke={theme.grid} />
                                        <text x={-10} y={yy + 4} textAnchor="end" fill={theme.mute}>{fmtTick(t, unit)}</text>
                                </g>
                        )
                })}
                {labels.map((l, i) => (
                        <g key={i}>
                                {i > 0 && <line x1={i * step} x2={i * step} y1={0} y2={h} stroke={theme.line} />}
                                <text x={i * step + step / 2} y={h + 20} textAnchor="middle" fill={bold === i ? theme.ink : theme.mute} fontWeight={bold === i ? 700 : 400}>{l}</text>
                        </g>
                ))}
        </g>
)
const Pie = ({ data, w, h }: { data: ChartData; w: number; h: number }) => {
        const s = data.series[0]
        if (!s) return null
        const total = s.values.reduce((a, b) => a + b, 0) || 1
        const r = Math.min(w, h) / 2 - 10
        const cx = w / 2
        const cy = h / 2
        let a = 0
        return (
                <g fontFamily={theme.font} fontSize={11}>
                        {s.values.map((v, i) => {
                                const a1 = a + (v / total) * Math.PI * 2
                                const mid = (a + a1) / 2
                                const d = arc(cx, cy, r, a, a1)
                                a = a1
                                return (
                                        <g key={i}>
                                                <path d={d} fill={fillOf(i)} stroke={theme.ink} strokeWidth={1} />
                                                <text x={cx + (r + 16) * Math.cos(mid - Math.PI / 2)} y={cy + (r + 16) * Math.sin(mid - Math.PI / 2) + 4} textAnchor="middle" fill={theme.body}>{data.labels[i]}</text>
                                        </g>
                                )
                        })}
                </g>
        )
}
const Bars = ({ spec, data, w, h, max }: { spec: ChartSpec; data: ChartData; w: number; h: number; max: number }) => {
        const n = data.labels.length
        const b = band(n, w)
        const k = Math.max(1, spec.stacked ? 1 : data.series.length)
        const bw = b.w / k
        return (
                <g>
                        {data.labels.map((_, i) => {
                                let acc = 0
                                return data.series.map((s, j) => {
                                        const v = s.values[i] ?? 0
                                        const hh = (v / max) * h
                                        const x0 = b.x(i) + (spec.stacked ? 0 : j * bw)
                                        const y0 = spec.stacked ? h - ((acc + v) / max) * h : h - hh
                                        acc += spec.stacked ? v : 0
                                        return <rect key={`${i}-${j}`} x={x0} y={y0} width={bw} height={hh} fill={fillOf(j)} stroke={theme.ink} strokeWidth={j === 0 ? 1.1 : 0} />
                                })
                        })}
                </g>
        )
}
const Lines = ({ spec, data, w, h, max }: { spec: ChartSpec; data: ChartData; w: number; h: number; max: number }) => {
        const n = data.labels.length
        const step = w / Math.max(1, n)
        const px = (i: number) => i * step + step / 2
        return (
                <g>
                        {data.series.map((s, j) => {
                                const pts = s.values.map((v, i) => `${px(i)},${h - (v / max) * h}`)
                                return (
                                        <g key={s.name}>
                                                {spec.kind === 'area' && <path d={`M${px(0)},${h} L${pts.join(' L')} L${px(n - 1)},${h} Z`} fill={fillOf(j)} opacity={0.8} />}
                                                <polyline points={pts.join(' ')} fill="none" stroke={strokeOf(j)} strokeWidth={1.8} strokeDasharray={dashOf(j)} />
                                                {s.values.map((v, i) => (
                                                        <circle key={i} cx={px(i)} cy={h - (v / max) * h} r={3} fill={theme.paper} stroke={strokeOf(j)} strokeWidth={1.5} />
                                                ))}
                                        </g>
                                )
                        })}
                </g>
        )
}
const Scatter = ({ data, w, h, max }: { data: ChartData; w: number; h: number; max: number }) => {
        const xs = data.series[0]?.values ?? []
        const ys = data.series[1]?.values ?? data.series[0]?.values ?? []
        const xmax = niceMax(Math.max(0, ...xs), ticks)
        return (
                <g>
                        {xs.map((x, i) => (
                                <circle key={i} cx={(x / xmax) * w} cy={h - ((ys[i] ?? 0) / max) * h} r={4} fill={theme.ink} />
                        ))}
                </g>
        )
}
export const Plot = ({ spec, data, width, height, x = 0, y = 0 }: PlotProps) => {
        const w = width - PAD.left - PAD.right
        const h = height - PAD.top - PAD.bottom
        const max = spec.max ?? niceMax(maxOf(data, spec.stacked), ticks)
        const horizontal = spec.kind === 'bar'
        const bodyData = horizontal ? { labels: [...data.labels].reverse(), series: data.series.map((s) => ({ ...s, values: [...s.values].reverse() })) } : data
        const labels = spec.kind === 'scatter' ? tickList(niceMax(Math.max(0, ...(data.series[0]?.values ?? [])), ticks), ticks).map((t) => fmtTick(t, '')) : bodyData.labels
        const step = w / Math.max(1, labels.length)
        return (
                <g transform={`translate(${x},${y})`}>
                        <Defs />
                        <rect x={0} y={0} width={width} height={height} rx={14} fill={theme.card} />
                        {spec.title && <text x={22} y={30} fontSize={14} fontWeight={700} fontFamily={theme.font} fill={theme.ink}>{spec.title}</text>}
                        <Legend spec={spec} data={data} x={spec.title ? 22 + textWidth(spec.title, 14) + 24 : 22} y={24} width={width - 44} />
                        <g transform={`translate(${PAD.left},${PAD.top})${horizontal ? ` rotate(90 ${w / 2} ${h / 2})` : ''}`}>
                                {spec.kind !== 'pie' && <Axes max={max} w={w} h={h} unit={spec.unit ?? ''} labels={labels} step={step} />}
                                {(spec.kind === 'column' || spec.kind === 'bar') && <Bars spec={spec} data={bodyData} w={w} h={h} max={max} />}
                                {(spec.kind === 'line' || spec.kind === 'area') && <Lines spec={spec} data={data} w={w} h={h} max={max} />}
                                {spec.kind === 'scatter' && <Scatter data={data} w={w} h={h} max={max} />}
                                {spec.kind === 'pie' && <Pie data={data} w={w} h={h} />}
                        </g>
                        {spec.yLabel && <text x={14} y={height / 2} transform={`rotate(-90 14 ${height / 2})`} textAnchor="middle" fontSize={11} fontFamily={theme.font} fill={theme.mute}>{spec.yLabel}</text>}
                        {spec.xLabel && <text x={PAD.left + w / 2} y={height - 10} textAnchor="middle" fontSize={11} fontFamily={theme.font} fill={theme.mute}>{spec.xLabel}</text>}
                </g>
        )
}
