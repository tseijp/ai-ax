import { BOARD_H, CELL_W, CELL_D, STAND_PC_X, STAND_PC_Z, STAND_SP_X, STAND_SP_Z, STAND_TOP, HAND_PITCH } from '../const'
import type { Side } from '../../game'
import type { LayoutMode } from '../const'

export const cellToWorld = (i: number): [number, number, number] => [
        ((i % 9) - 4) * CELL_W,
        BOARD_H,
        (Math.floor(i / 9) - 4) * CELL_D,
]

export const standCenter = (side: Side, mode: LayoutMode): [number, number, number] => {
        const s = side === 'sente' ? 1 : -1
        if (mode === 'pc') return [s * STAND_PC_X, 0, s * STAND_PC_Z]
        return [s * STAND_SP_X, 0, s * STAND_SP_Z]
}

export const handSlot = (n: number, side: Side): [number, number, number] => {
        const s = side === 'sente' ? 1 : -1
        return [s * ((n % 4) - 1.5) * HAND_PITCH, STAND_TOP, s * (Math.floor(n / 4) - 1.5) * HAND_PITCH]
}

export const handWorld = (n: number, side: Side, mode: LayoutMode): [number, number, number] => {
        const [cx, , cz] = standCenter(side, mode)
        const [sx, sy, sz] = handSlot(n, side)
        return [cx + sx, sy, cz + sz]
}
