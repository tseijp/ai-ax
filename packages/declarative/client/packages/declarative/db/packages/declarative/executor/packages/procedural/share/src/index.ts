import { GUTTER, SQUARE } from '@ai-ax/client-db-share'
import type { Snap } from '@ai-ax/client-db-share'

type Laid = Pick<Snap, 'lefts'>

const _LETTERS = 26

export const labelBox = (left: number, top: number, width: number) => ({ position: 'absolute' as const, left: left * SQUARE, top: top * SQUARE, width: width * SQUARE, height: SQUARE })

export const boxOf = ({ lefts, left }: Laid & Pick<Snap, 'left'>, slot: number, index: number) => labelBox(lefts[index] - left + GUTTER, slot + 2, (lefts[index + 1] ?? lefts[index]) - lefts[index])

export const spanOf = ({ cols, lefts }: Laid & Pick<Snap, 'cols'>, left: number, wide: number) => cols.map((_, index) => index).filter((index) => lefts[index] < left + wide && lefts[index + 1] > left)

export const colAt = ({ lefts }: Laid, at: number) => lefts.findIndex((left, index) => left <= at && at < lefts[index + 1])

export const letterOf = (index: number): string => (index < 0 ? '' : letterOf(Math.floor(index / _LETTERS) - 1) + String.fromCharCode(65 + (index % _LETTERS)))

export const textAt = ({ rows, head, held }: Snap, slot: number, name: string) => held[`${rows[slot]?.[0]}/${name}`]?.text ?? rows[slot]?.[head.indexOf(name) + 1] ?? ''
