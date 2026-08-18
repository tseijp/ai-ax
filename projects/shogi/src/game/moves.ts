import type { Piece, Side } from './types'

export const xOf = (i: number) => i % 9

export const zOf = (i: number) => Math.floor(i / 9)

export const idx = (x: number, z: number) => z * 9 + x

export const onBoard = (x: number, z: number) => x >= 0 && x <= 8 && z >= 0 && z <= 8

export const forward = (side: Side) => (side === 'sente' ? -1 : 1)

const KING = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]

const ORTHO = [[0, -1], [0, 1], [-1, 0], [1, 0]]

const DIAG = [[-1, -1], [1, -1], [-1, 1], [1, 1]]

const goldSteps = (f: number) => [[0, f], [-1, f], [1, f], [-1, 0], [1, 0], [0, -f]]

const silverSteps = (f: number) => [[0, f], [-1, f], [1, f], [-1, -f], [1, -f]]

const stepOffsets = (piece: Piece): number[][] => {
        const f = forward(piece.side)
        if (piece.promoted && piece.type === 'KA') return ORTHO
        if (piece.promoted && piece.type === 'HI') return DIAG
        if (piece.promoted) return goldSteps(f)
        if (piece.type === 'FU') return [[0, f]]
        if (piece.type === 'KE') return [[-1, 2 * f], [1, 2 * f]]
        if (piece.type === 'GI') return silverSteps(f)
        if (piece.type === 'KI') return goldSteps(f)
        if (piece.type === 'OU') return KING
        return []
}

const slideDirs = (piece: Piece): number[][] => {
        if (piece.type === 'KY' && !piece.promoted) return [[0, forward(piece.side)]]
        if (piece.type === 'KA') return DIAG
        if (piece.type === 'HI') return ORTHO
        return []
}

export const pieceMoves = (board: (Piece | null)[], from: number): number[] => {
        const piece = board[from]
        if (!piece) return []
        const x = xOf(from)
        const z = zOf(from)
        const out: number[] = []
        for (const [dx, dz] of stepOffsets(piece)) {
                const nx = x + dx
                const nz = z + dz
                if (!onBoard(nx, nz)) continue
                const target = board[idx(nx, nz)]
                if (target && target.side === piece.side) continue
                out.push(idx(nx, nz))
        }
        for (const [dx, dz] of slideDirs(piece)) {
                let nx = x + dx
                let nz = z + dz
                while (onBoard(nx, nz)) {
                        const target = board[idx(nx, nz)]
                        if (target && target.side === piece.side) break
                        out.push(idx(nx, nz))
                        if (target) break
                        nx += dx
                        nz += dz
                }
        }
        return out
}
