export type Side = 'sente' | 'gote'

export type PieceType = 'FU' | 'KY' | 'KE' | 'GI' | 'KI' | 'KA' | 'HI' | 'OU'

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
