import { slope } from './blur'
import { sum } from './part'

const WEAK = 0.03

const HARD = 0.1

export const curve = (soft: Float32Array, n: number, sigma: number) => {
        const { dx, dy } = slope(soft, n)
        const a = slope(dx, n)
        const b = slope(dy, n)
        const gain = sigma * sigma
        const half = a.dx.map((v, i) => (v + b.dy[i]) * 0.5 * gain)
        const bend = a.dx.map((v, i) => Math.hypot((v - b.dy[i]) * 0.5, (a.dy[i] + b.dx[i]) * 0.5) * gain)
        return { half, bend }
}

export const line = {
        size: 6,
        fill: (c: { half: Float32Array; bend: Float32Array }, ids: number[]) => [
                sum(ids, (i) => (c.bend[i] - c.half[i] > WEAK ? 1 : 0)),
                sum(ids, (i) => (c.bend[i] + c.half[i] > WEAK ? 1 : 0)),
                sum(ids, (i) => (c.half[i] - c.bend[i] > WEAK * 0.5 ? 1 : 0)),
                sum(ids, (i) => (c.bend[i] - c.half[i] > HARD ? 1 : 0)),
                sum(ids, (i) => (c.bend[i] + c.half[i] > HARD ? 1 : 0)),
                ids.length,
        ],
        read: (t: number[]) => [t[0] / t[5], t[1] / t[5], t[2] / t[5], t[3] / t[5], t[4] / t[5]],
}
