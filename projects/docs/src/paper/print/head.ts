import { MICRON } from '../const'
import { GAP, SWATH } from './const'
import type { Sweep } from './types'

export const swath = Math.round(SWATH / MICRON)

export const gap = Math.round(GAP / MICRON)

export const slack = 0.01

export const travel = (width: number) => width + 3 * gap + 1

export const sweep = (progress: number, width: number, height: number): Sweep => {
        const rows = Math.max(1, Math.ceil(height / swath - slack))
        const turn = Math.min(Math.max(progress, 0), 1) * rows
        const row = Math.min(Math.floor(turn), rows - 1)
        const reach = (turn - row) * travel(width)
        const isBack = row % 2 === 1
        return { row, reach, isBack }
}
