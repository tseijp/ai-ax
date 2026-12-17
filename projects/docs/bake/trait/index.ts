import { band } from './band'
import { blur } from './blur'
import { depth } from './depth'
import { flow, herd, tensor } from './flow'
import { grain } from './grain'
import { curve, line } from './line'
import { cut, pool } from './part'
import { pore } from './pore'
import { reach } from './reach'
import { tone } from './tone'

const SCALES = [1, 2, 4, 8]

export const TRAITS = [
        { group: 'tone', names: ['mid', 'swing', 'tilt', 'dark', 'deep', 'glow', 'depth'], floor: [0.03, 0.03, 0.04, 0.01, 0.05, 0.015, 0.05] },
        { group: 'size', names: ['pore', 'wall', 'spark', 'across', 'along', 'scale'], floor: [0.1, 0.1, 0.1, 0.08, 0.08, 0.05] },
        { group: 'relief', names: ['grain', 'rough0', 'rough1', 'rough2', 'rough3', 'rough4'], floor: [0.05, 0.05, 0.05, 0.05, 0.05, 0.05] },
        { group: 'lean', names: ['lean0', 'lean1', 'lean2', 'lean3', 'lean4'], floor: [0.05, 0.08, 0.08, 0.1, 0.15] },
        { group: 'flow', names: ['flow1', 'flow2', 'flow4', 'flow8', 'herd'], floor: [0.02, 0.02, 0.02, 0.03, 0.04] },
        {
                group: 'line',
                names: ['thread1', 'crack1', 'pit1', 'wire1', 'slit1', 'thread2', 'crack2', 'pit2', 'wire2', 'slit2'],
                floor: [0.01, 0.01, 0.01, 0.004, 0.004, 0.01, 0.01, 0.01, 0.004, 0.004],
        },
]

export const tally = (gray: ArrayLike<number>, n: number) => {
        const raw = Float32Array.from(gray, (v) => v / 255)
        const soft = [...SCALES, 16].map((s) => blur(raw, n, s))
        const mid = Float32Array.from(soft[0]).sort()[Math.floor((n * n) / 2)]
        const mean = soft[0].reduce((a, v) => a + v, 0) / soft[0].length
        const bands = [raw.map((v, i) => v - soft[0][i]), ...SCALES.map((_, k) => soft[k].map((v, i) => v - soft[k + 1][i]))]
        const fields = SCALES.map((s, k) => tensor(soft[k], n, s * 3))
        const wide = tensor(soft[1], n, 6)
        const curves = [curve(soft[0], n, 1), curve(soft[1], n, 2)]
        const pores = pore.fill(soft[0], raw, n, mid)
        const busy = blur(bands[0].map((v) => v * v), n, 4).map((v) => Math.sqrt(Math.max(v, 0)))
        const one = (ids: number[], k: number) => [
                ...tone.fill(soft[0], raw, ids, mid),
                ...depth.fill(soft[2], busy, ids),
                ...pores[k],
                ...reach.fill(soft[0], n, wide, ids, mean),
                ...grain.fill(raw, n, ids, mean),
                ...bands.flatMap((b) => band.fill(b, ids)),
                ...fields.flatMap((f) => flow.fill(f, ids)),
                ...herd.fill(wide, ids),
                ...curves.flatMap((c) => line.fill(c, ids)),
        ]
        return cut(n).map(one)
}

export const derive = (rows: number[][], micron: number) => {
        const t = pool(rows)
        const take = (() => {
                let at = 0
                return (size: number) => t.slice(at, (at += size))
        })()
        const tones = [...tone.read(take(tone.size)), ...depth.read(take(depth.size))]
        const sizes = [...pore.read(take(pore.size), micron), ...reach.read(take(reach.size), micron)]
        const grains = grain.read(take(grain.size))
        const stats = [0, 1, 2, 3, 4].map(() => band.read(take(band.size)))
        const flows = SCALES.flatMap(() => flow.read(take(flow.size)))
        const herds = herd.read(take(herd.size))
        const lines = [0, 1].flatMap(() => line.read(take(line.size)))
        const scale = sizes.reduce((a, s) => a + s, 0) / sizes.length
        return [...tones, ...sizes, scale, ...grains, ...stats.map((s) => s[0]), ...stats.map((s) => s[1]), ...flows, ...herds, ...lines]
}
