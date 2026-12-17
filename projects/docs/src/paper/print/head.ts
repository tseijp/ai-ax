import { MICRON } from '../const'
import { GAP, SWATH } from './const'
import type { Sweep } from './types'

export const swath = SWATH / MICRON

export const gap = GAP / MICRON

export const travel = (width: number) => width + 3 * gap + 1

export const sweep = (progress: number, width: number, height: number): Sweep => {
        const rows = Math.max(1, Math.ceil(height / swath))
        const turn = Math.min(Math.max(progress, 0), 1) * rows
        const row = Math.min(Math.floor(turn), rows - 1)
        const reach = (turn - row) * travel(width)
        const isBack = row % 2 === 1
        return { row, reach, isBack }
}
