import type { Shot } from './types'

export const SIZE = 512

export const RING = 2200

export const SHOTS: Shot[] = [
        { name: 'denim1x100', field: 1270, look: { base: 0.5, tilt: 0.6, edge: 0.5, pit: 0.3, sky: 1.5, bias: 0, gain: 1, noise: 0 } },
        { name: 'denim1x1000', field: 127, look: { base: 0.5, tilt: 0.6, edge: 0.5, pit: 0.3, sky: 1.5, bias: 0, gain: 1, noise: 0 } },
        { name: 'denim2x2500', field: 50.8, look: { base: 0.5, tilt: 0.6, edge: 0.5, pit: 0.3, sky: 1.5, bias: 0, gain: 1, noise: 0 } },
]
