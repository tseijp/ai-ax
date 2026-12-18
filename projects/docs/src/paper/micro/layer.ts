import { SEED } from '../const'
import { SPAN, UNIT, snap } from './const'
import type { Layer } from './types'

const AXES = [
        [1, 0],
        [1, 2],
        [1, -1],
        [0, 1],
        [2, -1],
        [1, 1],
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
        const cells = snap((52 + 18 * random()) * UNIT * norm)
        const reach = snap((2000 + 1800 * random()) * UNIT * norm)
        const waves = [snap((520 + 300 * random()) * UNIT * norm), snap((150 + 60 * random()) * UNIT * norm)]
        const pitch = cells / UNIT / norm
        return {
                index,
                m,
                n,
                norm,
                pitch,
                cells,
                count: SPAN / cells,
                reach,
                turns: SPAN / reach,
                skew: Math.round((SPAN / cells) * 0.61803),
                salt: Math.floor(random() * 4294967296),
                waves,
                bands: [snap(1300 * UNIT * norm), snap(420 * UNIT * norm)],
                sways: [(0.9 * waves[0]) / UNIT / norm, (0.12 * waves[1]) / UNIT / norm],
                fill: 0.75 + 0.2 * random(),
                thin: 8,
                wide: Math.min(pitch * 0.75, 46),
        }
}

export const LAYERS = AXES.map(createLayer)

export const DEEP: Layer = { ...createLayer([2, 1], 6), fill: 1, thin: 30 }
