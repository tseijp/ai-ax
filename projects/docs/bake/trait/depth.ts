import { sum } from './part'

export const depth = {
        size: 6,
        fill: (a: Float32Array, b: Float32Array, ids: number[]) => [
                sum(ids, (i) => a[i]),
                sum(ids, (i) => b[i]),
                sum(ids, (i) => a[i] * b[i]),
                sum(ids, (i) => a[i] * a[i]),
                sum(ids, (i) => b[i] * b[i]),
                ids.length,
        ],
        read: (t: number[]) => {
                const [a, b] = [t[0] / t[5], t[1] / t[5]]
                const cross = t[2] / t[5] - a * b
                return [cross / (Math.sqrt(Math.max(t[3] / t[5] - a * a, 0) * Math.max(t[4] / t[5] - b * b, 0)) + 1e-9)]
        },
}
