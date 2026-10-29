import { TRACKS } from '../../../../const'
import type { Placement } from '../grid'
const rawOf = (s: number, k: number): number => {
        if (k > 4) return Math.max(2, Math.min(2 * k, (s * k) / 6))
        const sp = Math.max(1, Math.min(k, Math.ceil((s * k) / 6)))
        return (sp > k / 2 ? k : sp) * 2
}
const balance = (raws: number[], T: number): number[] => {
        const sum = raws.reduce((a, b) => a + b, 0)
        const target = Math.min(T, 2 * Math.round(sum / 2))
        const out = raws.map((v) => Math.floor(v))
        const mid = (raws.length - 1) / 2
        let rest = target - out.reduce((a, b) => a + b, 0)
        const inward = rest % 2 !== 0
        const grow = raws.map((v, i) => ({ i, frac: v - Math.floor(v), d: Math.abs(i - mid) })).sort((a, b) => b.frac - a.frac || (inward ? a.d - b.d : b.d - a.d) || a.i - b.i)
        grow.forEach((q) => rest > 0 && (out[q.i]++, rest--))
        return out
}
export const fit = (list: Placement[], k: number): Placement[] => {
        if (k >= TRACKS) return list
        const T = k * 2
        const rows: { p: Placement; raw: number }[][] = []
        let cur: { p: Placement; raw: number }[] = []
        let used = 0
        let from = list[0]?.row ?? 0
        list.forEach((p) => {
                const raw = rawOf(p.span, k)
                const wrap = cur.length > 0 && (p.row !== from || used + raw > T + 1e-6)
                if (wrap) (rows.push(cur), (cur = []), (used = 0))
                from = p.row
                cur.push({ p, raw })
                used += raw
        })
        if (cur.length) rows.push(cur)
        let x = 0
        return rows.flatMap((row, r) => {
                const spans = balance(
                        row.map((q) => q.raw),
                        T,
                )
                x = (T - spans.reduce((a, b) => a + b, 0)) / 2
                return row.map((q, i) => {
                        const out = { ...q.p, start: x, span: spans[i], row: r }
                        x += spans[i]
                        return out
                })
        })
}
