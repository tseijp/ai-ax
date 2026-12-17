import { SEED } from '../const'
import { SPAN, UNIT, snap } from './const'
import type { Layer } from './types'

const AXES = [
        [1, 0],
        [1, 2],
        [1, -1],
        [3, 1],
        [0, 1],
        [2, -1],
        [1, 1],
        [1, -3],
        [2, 1],
        [1, -2],
        [1, 3],
        [3, -1],
]

const createRandom = (seed: number) => {
        let state = seed >>> 0
        return () => {
                state = (state + 0x6d2b79f5) >>> 0
                const a = Math.imul(state ^ (state >>> 15), 1 | state)
                const b = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a
                return ((b ^ (b >>> 14)) >>> 0) / 4294967296
        }
}

const random = createRandom(SEED)

const createLayer = ([m, n]: number[], index: number): Layer => {
        const norm = Math.hypot(m, n)
        const cells = snap((30 + 16 * random()) * UNIT * norm)
        const reach = snap((2000 + 1800 * random()) * UNIT * norm)
        const pitch = cells / UNIT / norm
        const count = SPAN / cells
        const blend = [random() - 0.5, random() - 0.5, random() - 0.5]
        const size = Math.hypot(blend[0], blend[1], blend[2])
        return {
                index,
                m,
                n,
                norm,
                pitch,
                cells,
                count,
                reach,
                turns: SPAN / reach,
                skew: Math.round(count * 0.61803),
                salt: Math.floor(random() * 4294967296),
                blend: blend.map((b) => b / size),
                fill: 0.55 + 0.2 * random(),
                thin: 10,
                wide: Math.min(pitch * 0.96, 44),
        }
}

export const LAYERS = AXES.map(createLayer)
