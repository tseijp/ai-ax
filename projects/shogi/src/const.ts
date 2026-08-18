export type Side = 'sente' | 'gote'
export type PieceType = 'FU' | 'KY' | 'KE' | 'GI' | 'KI' | 'KA' | 'HI' | 'OU'
export type LayoutMode = 'pc' | 'sp'
export interface PieceSize {
        w: number
        h: number
        t: number
}
export const BOARD_W = 0.333
export const BOARD_D = 0.364
export const BOARD_H = 0.24
export const GRID_W = 0.2835
export const GRID_D = 0.3132
export const CELL_W = GRID_W / 9
export const CELL_D = GRID_D / 9
export const FLOOR_SIZE = 3.2
export const STAND_TOP = 0.22
export const STAND_SIZE = 0.15
export const STAND_PC_X = BOARD_W / 2 + STAND_SIZE / 2 + 0.002
export const STAND_PC_Z = 0.107
export const STAND_SP_X = 0.09
export const STAND_SP_Z = BOARD_D / 2 + STAND_SIZE / 2 + 0.002
export const HAND_PITCH = 0.034
export const ENGRAVE_DEPTH = 0.0005
export const SDF_SIZE = 512
export const SDF_BOX = 0.72
export const TEXT_PAD = 0.17
export const PIECE_UV_W = 0.4
export const PIECE_UV_H = 0.9
export const PIECE_SIZES: Record<PieceType, PieceSize> = {
        OU: { w: 0.0286, h: 0.0324, t: 0.0092 },
        HI: { w: 0.0276, h: 0.0313, t: 0.009 },
        KA: { w: 0.0276, h: 0.0313, t: 0.009 },
        KI: { w: 0.0265, h: 0.0303, t: 0.0088 },
        GI: { w: 0.0265, h: 0.0303, t: 0.0088 },
        KE: { w: 0.0253, h: 0.0292, t: 0.0086 },
        KY: { w: 0.0232, h: 0.0286, t: 0.0084 },
        FU: { w: 0.022, h: 0.0275, t: 0.0082 },
}
