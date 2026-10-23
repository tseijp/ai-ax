import { TRACKS } from '../../const'
export { TRACKS }
export interface Placement {
        id: string
        start: number
        span: number
        row: number
}
const clampSpan = (n: number): number => Math.max(1, Math.min(TRACKS, Math.round(n)))
export const spanOf = (el: any, count: number): number => {
        if (el.span) return clampSpan(el.span)
        if (el.width) return clampSpan((el.width * TRACKS) / 100)
        return clampSpan(Math.floor(TRACKS / Math.max(1, count)))
}
export const flow = (els: any[]): Placement[] => {
        let cursor = 0
        let row = 0
        return els.map((el) => {
                const span = spanOf(el, els.length)
                let start = Math.min(el.start ?? cursor, TRACKS - span)
                if (start < cursor && cursor + span <= TRACKS) start = cursor
                if (start < cursor) {
                        row++
                        cursor = 0
                        start = Math.min(el.start ?? 0, TRACKS - span)
                }
                cursor = start + span
                return { id: el.id, start, span, row }
        })
}
export const compress = (spans: number[]): number[] => {
        const total = spans.reduce((a, b) => a + b, 0)
        if (total <= TRACKS) return spans
        const exact = spans.map((s) => (s * TRACKS) / total)
        const out = exact.map((v) => Math.max(1, Math.floor(v)))
        let rest = TRACKS - out.reduce((a, b) => a + b, 0)
        const order = exact.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac)
        for (const o of order) {
                if (rest <= 0) break
                out[o.i]++
                rest--
        }
        while (rest < 0) {
                const j = out.indexOf(Math.max(...out))
                if (out[j] <= 1) break
                out[j]--
                rest++
        }
        return out
}
