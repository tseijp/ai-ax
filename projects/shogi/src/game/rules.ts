import { pieceMoves, xOf, zOf } from './moves'
import type { GameState, Piece, PieceType, Side } from './types'

export const opponent = (side: Side): Side => (side === 'sente' ? 'gote' : 'sente')

export const findKing = (board: (Piece | null)[], side: Side) =>
        board.findIndex((p) => !!p && p.side === side && p.type === 'OU')

export const attacked = (board: (Piece | null)[], target: number, by: Side) => {
        for (let i = 0; i < 81; i++) {
                const p = board[i]
                if (!p || p.side !== by) continue
                if (pieceMoves(board, i).includes(target)) return true
        }
        return false
}

export const inCheckBoard = (board: (Piece | null)[], side: Side) => {
        const king = findKing(board, side)
        if (king < 0) return false
        return attacked(board, king, opponent(side))
}

export const legalMoves = (state: GameState, from: number): number[] => {
        const piece = state.board[from]
        if (!piece || piece.side !== state.turn) return []
        return pieceMoves(state.board, from).filter((to) => {
                const board = state.board.slice()
                board[to] = piece
                board[from] = null
                return !inCheckBoard(board, piece.side)
        })
}

const isDead = (type: PieceType, side: Side, z: number) => {
        const depth = side === 'sente' ? z : 8 - z
        if ((type === 'FU' || type === 'KY') && depth === 0) return true
        if (type === 'KE' && depth <= 1) return true
        return false
}

const isNifu = (board: (Piece | null)[], side: Side, x: number) => {
        for (let z = 0; z < 9; z++) {
                const p = board[z * 9 + x]
                if (p && p.side === side && p.type === 'FU' && !p.promoted) return true
        }
        return false
}

export const dropSquares = (state: GameState, type: PieceType): number[] => {
        const out: number[] = []
        for (let i = 0; i < 81; i++) {
                if (state.board[i]) continue
                if (isDead(type, state.turn, zOf(i))) continue
                if (type === 'FU' && isNifu(state.board, state.turn, xOf(i))) continue
                const board = state.board.slice()
                board[i] = { type, side: state.turn, promoted: false }
                if (inCheckBoard(board, state.turn)) continue
                out.push(i)
        }
        return out
}

export const hasAnyMove = (state: GameState): boolean => {
        for (let i = 0; i < 81; i++) {
                const p = state.board[i]
                if (!p || p.side !== state.turn) continue
                if (legalMoves(state, i).length > 0) return true
        }
        const seen: PieceType[] = []
        for (const type of state.hands[state.turn]) {
                if (seen.includes(type)) continue
                seen.push(type)
                if (dropSquares(state, type).length > 0) return true
        }
        return false
}

export const isPawnDropMate = (state: GameState, to: number): boolean => {
        const enemy = opponent(state.turn)
        const board = state.board.slice()
        board[to] = { type: 'FU', side: state.turn, promoted: false }
        if (!inCheckBoard(board, enemy)) return false
        const next: GameState = { board, hands: state.hands, turn: enemy, winner: null, last: to }
        return !hasAnyMove(next)
}
