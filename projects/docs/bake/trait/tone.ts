import { sum } from './part'

const BINS = 64

const level = (bins: number[], q: number) => {
        const total = bins.reduce((a, b) => a + b, 0)
        const walk = bins.reduce((acc, b) => [...acc, acc[acc.length - 1] + b], [0])
        const k = walk.findIndex((w) => w >= q * total)
        const inside = (q * total - walk[k - 1]) / Math.max(walk[k] - walk[k - 1], 1e-9)
        return (k - 1 + inside) / BINS
}

export const tone = {
        size: BINS + 4,
        fill: (soft: Float32Array, raw: Float32Array, ids: number[], mid: number) => {
                const bins = new Array(BINS).fill(0)
                ids.forEach((i) => (bins[Math.min(BINS - 1, Math.floor(soft[i] * BINS))] += 1))
                const dark = sum(ids, (i) => (soft[i] < mid * 0.4 ? 1 : 0))
                const deep = sum(ids, (i) => (soft[i] < mid * 0.4 ? soft[i] / mid : 0))
                const glow = sum(ids, (i) => (raw[i] > Math.min(0.98, mid * 1.5) ? 1 : 0))
                return [...bins, dark, deep, glow, ids.length]
        },
        read: (t: number[]) => {
                const [dark, deep, glow, count] = t.slice(BINS)
                const [low, mid, high] = [0.1, 0.5, 0.9].map((q) => level(t.slice(0, BINS), q))
                return [mid, high - low, (high + low - 2 * mid) / (high - low + 1e-9), dark / count, dark > 0 ? deep / dark : 0.4, glow / count]
        },
}
