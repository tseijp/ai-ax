import type { ChartData, Series } from '../../types'
export const toNum = (v: string | number): number => {
        if (typeof v === 'number') return v
        const n = Number(String(v).replace(/[,¥%\s]/g, ''))
        return Number.isFinite(n) ? n : 0
}
export const fmtNum = (n: number, unit = ''): string => `${Math.round(n * 100) / 100 === Math.round(n) ? Math.round(n).toLocaleString('ja-JP') : (Math.round(n * 100) / 100).toLocaleString('ja-JP')}${unit}`
export const fmtTick = (n: number, unit = ''): string => {
        if (n === 0) return '0'
        if (Math.abs(n) >= 100000000) return `${fmtNum(n / 100000000)}億${unit}`
        if (Math.abs(n) >= 10000) return `${fmtNum(n / 10000)}万${unit}`
        if (Math.abs(n) >= 1000) return `${fmtNum(n / 1000)}千${unit}`
        return fmtNum(n, unit)
}
export const niceMax = (max: number, count = 7): number => {
        if (max <= 0) return count
        const raw = max / count
        const mag = Math.pow(10, Math.floor(Math.log10(raw)))
        const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= raw) ?? mag * 10
        return step * count
}
export const tickList = (max: number, count = 7): number[] => Array.from({ length: count + 1 }, (_, i) => (max / count) * i)
export const dataOf = (head: string[], rows: string[][], x: string, ys: string[]): ChartData => {
        const xi = head.indexOf(x)
        const labels = rows.map((r) => (xi >= 0 ? (r[xi] ?? '') : ''))
        const series: Series[] = ys.map((y) => {
                const yi = head.indexOf(y)
                return { name: y, values: rows.map((r) => toNum(yi >= 0 ? (r[yi] ?? '') : '')) }
        })
        return { labels, series }
}
export const maxOf = (data: ChartData, stacked = false): number => {
        if (stacked) return Math.max(0, ...data.labels.map((_, i) => data.series.reduce((a, s) => a + (s.values[i] ?? 0), 0)))
        return Math.max(0, ...data.series.flatMap((s) => s.values))
}
export const textWidth = (text: string, size: number): number => Array.from(text).reduce((w, c) => w + (c.charCodeAt(0) > 255 ? size : size * 0.56), 0)
export const band = (count: number, width: number, padding = 0.42) => {
        const step = width / Math.max(1, count)
        const w = step * (1 - padding)
        return { step, w, x: (i: number) => i * step + (step - w) / 2 }
}
export const polar = (cx: number, cy: number, r: number, a: number): [number, number] => [cx + r * Math.cos(a - Math.PI / 2), cy + r * Math.sin(a - Math.PI / 2)]
export const arc = (cx: number, cy: number, r: number, a0: number, a1: number): string => {
        const [x0, y0] = polar(cx, cy, r, a0)
        const [x1, y1] = polar(cx, cy, r, a1)
        const large = a1 - a0 > Math.PI ? 1 : 0
        return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1} Z`
}
