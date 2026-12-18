import { blur, slope } from './blur'
import { sum } from './part'

export interface Tensor {
        xx: Float32Array
        yy: Float32Array
        xy: Float32Array
}

export const tensor = (soft: Float32Array, n: number, sigma: number): Tensor => {
        const { dx, dy } = slope(soft, n)
        const xx = blur(
                dx.map((v) => v * v),
                n,
                sigma,
        )
        const yy = blur(
                dy.map((v) => v * v),
                n,
                sigma,
        )
        const xy = blur(
                dx.map((v, i) => v * dy[i]),
                n,
                sigma,
        )
        return { xx, yy, xy }
}

export const flow = {
        size: 2,
        fill: (t: Tensor, ids: number[]) => [sum(ids, (i) => Math.hypot(t.xx[i] - t.yy[i], 2 * t.xy[i])), sum(ids, (i) => t.xx[i] + t.yy[i])],
        read: (t: number[]) => [t[0] / (t[1] + 1e-12)],
}

export const herd = {
        size: 2,
        fill: (t: Tensor, ids: number[]) => {
                const [xx, yy, xy] = [sum(ids, (i) => t.xx[i]), sum(ids, (i) => t.yy[i]), sum(ids, (i) => t.xy[i])]
                return [Math.hypot(xx - yy, 2 * xy), xx + yy]
        },
        read: (t: number[]) => [t[0] / (t[1] + 1e-12)],
}
