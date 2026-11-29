export const SQUARE = 24

export const PAPER = 35

export const ROWS = 30

export const BATCH = 2000

export const WIDE = 12

export const GUTTER = 2

export const BUFFER = 10

export const SPARE = 6

export const FIT = [4, 190]

export const HIDDEN = 'hidden'

export const OPS = ['state', 'send', 'clip', 'after']

export const OP: Record<string, number> = Object.fromEntries(OPS.map((name, at) => [name, at]))
