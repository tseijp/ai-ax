import matter from './matter.json'
import micro from './micro.json'

export const SIZE = 2048

export const PER = 70

export const LONG = [6, 28]

export const LEAN = 0.25

export const FLOC = 0.35

export const TOP = 10

export const BATCH = 131072

export const PACE = 2

export const TONE = [0.985, 0.985, 0.982]

export const COARSE = { odds: 1 / 60000, long: 2.2, lift: 1 }

export const LIGHT = { form: 0.035, bump: 0.22, top: 40, soft: 1.5, cast: 0.24, sheen: 0.012, spark: 1, shive: 0.06 }

export const LAMP = { x: 0.5, high: 0.34, wide: 1.6, gap: 2.2, pace: 1 }

export const SOAK = { time: 1500, halo: 1, grow: 3.2, damp: 11, edge: 0.22 }

export const PRINT = { lay: 0.22, top: 3, pit: 0.9, floor: 0.085, gloss: 4 }

export const WET = { tension: 0.03, thick: 0.002, angle: 85.3, tick: 1 / 120, cell: 2, ratio: 2 }

const wick = (matter.pore * 0.5e-6 * WET.tension * Math.cos((WET.angle * Math.PI) / 180) * WET.tick) / (2 * WET.thick * (WET.cell * micro.grain * 1e-6) ** 2)

export const INK = { cell: WET.cell, flow: wick, along: (WET.ratio - 1) / (WET.ratio + 1), slow: 0.25, gate: [0.34, 0.07], damp: 0.001, carry: 0.9, fix: [0.01, 0.08], dry: 0.0022, load: [0.9, 2.4], dense: 3.2, tooth: 1.5, skip: 0.03, pen: [1.6, 4.5, 0.08], steps: 2, rest: 420 }

export const RISE = { from: 0.8, span: 0.3, stage: 0.72, intro: 2.2 }

export const PIN = { from: 0.06, to: 0.72, last: 0.86 }

export const MICRO = micro

export const SEEN = 0.86

export const FULL = 0.62
