import type { Look, Shot } from './types'

export const SIZE = 512

export const RING = 2200

export const TOP = 0.75

const BEAM = { base: 0.5, tilt: 0.3, edge: 0.1, pit: 0.3, sky: 1, well: 0.8 }

const tune = (soft: number, noise: number, gain: number, bias: number): Look => ({ ...BEAM, soft, noise, gain, bias })

export const SHOTS: Shot[] = [
        { name: 'denim1x100', field: 1270, look: tune(0.4, 0, 2.887, -0.726) },
        { name: 'denim1x1000', field: 127, look: tune(1, 0.05, 3, -0.494) },
        { name: 'denim2x2500', field: 50.8, look: tune(0.4, 0.05, 2.514, -0.291) },
]
