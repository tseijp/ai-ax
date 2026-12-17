import { TEXEL, TILE } from '../const'

export const DEPTH = 40

export const UNIT = 10

export const SPAN = Math.round(TILE * TEXEL * UNIT)

export const THIN = 3.5

export const THICK = 7

export const SOFT = 9

export const SAG = 0.4

export const FINES = 14

export const FAR = 130

const ROOTS = Array.from({ length: Math.floor(Math.sqrt(SPAN)) }, (_, i) => i + 1).filter((d) => SPAN % d === 0)

const PARTS = ROOTS.flatMap((d) => [d, SPAN / d])

export const snap = (target: number) => PARTS.reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a))
