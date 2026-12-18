import { sum } from './part'

export const band = {
        size: 3,
        fill: (map: Float32Array, ids: number[]) => [sum(ids, (i) => map[i] * map[i]), sum(ids, (i) => map[i] * map[i] * map[i]), ids.length],
        read: (t: number[]) => {
                const power = t[0] / t[2]
                return [Math.log(Math.sqrt(power) + 1e-4), t[1] / t[2] / (Math.pow(power, 1.5) + 1e-9)]
        },
}
