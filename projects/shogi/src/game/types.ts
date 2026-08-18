import type { Side, PieceType } from '../const'

export type { Side, PieceType }

export interface Piece {
        type: PieceType
        side: Side
        promoted: boolean
}

export interface GameState {
        board: (Piece | null)[]
        hands: Record<Side, PieceType[]>
        turn: Side
        winner: Side | null
        last: number
}
