import type { Tensor } from './flow'

const LAGS = [1, 2, 4, 8, 16, 32]

const sample = (map: Float32Array, n: number, x: number, y: number) => {
        const cx = Math.min(Math.max(x, 0), n - 1.001)
        const cy = Math.min(Math.max(y, 0), n - 1.001)
        const [ix, iy] = [Math.floor(cx), Math.floor(cy)]
        const [fx, fy] = [cx - ix, cy - iy]
        const top = map[iy * n + ix] * (1 - fx) + map[iy * n + ix + 1] * fx
        const low = map[(iy + 1) * n + ix] * (1 - fx) + map[(iy + 1) * n + ix + 1] * fx
        return top * (1 - fy) + low * fy
}

const half = (t: number[], offset: number) => {
        const curve = LAGS.map((_, k) => t[offset + k] / (t[0] + 1e-12))
        const k = curve.findIndex((c) => c < 0.5)
        if (k < 0) return LAGS[LAGS.length - 1] * 2
        const before = k === 0 ? 1 : curve[k - 1]
        const start = k === 0 ? 0.5 : LAGS[k - 1]
        return start * Math.pow(LAGS[k] / start, (before - 0.5) / (before - curve[k] + 1e-9))
}

export const reach = {
        size: 1 + LAGS.length * 2,
        fill: (soft: Float32Array, n: number, t: Tensor, ids: number[], mean: number) => {
                const out = new Array(1 + LAGS.length * 2).fill(0)
                for (let k = 0; k < ids.length; k++) {
                        const i = ids[k]
                        const [x, y, v] = [i % n, Math.floor(i / n), soft[i] - mean]
                        const turn = 0.5 * Math.atan2(2 * t.xy[i], t.xx[i] - t.yy[i])
                        const [c, s] = [Math.cos(turn), Math.sin(turn)]
                        out[0] += v * v
                        for (let l = 0; l < LAGS.length; l++) {
                                out[1 + l] += v * (sample(soft, n, x + LAGS[l] * c, y + LAGS[l] * s) - mean)
                                out[1 + LAGS.length + l] += v * (sample(soft, n, x - LAGS[l] * s, y + LAGS[l] * c) - mean)
                        }
                }
                return out
        },
        read: (t: number[], micron: number) => [Math.log(half(t, 1) * micron), Math.log(half(t, 1 + LAGS.length) * micron)],
}
