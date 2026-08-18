import { zOf } from './moves'
import { dropSquares, hasAnyMove, inCheckBoard, isPawnDropMate, legalMoves, opponent } from './rules'
import type { GameState, Piece, PieceType, Side } from './types'

export type { GameState, Piece, PieceType, Side }

const SETUP: PieceType[] = ['KY', 'KE', 'GI', 'KI', 'OU', 'KI', 'GI', 'KE', 'KY']

export const initial = (): GameState => {
        const board: (Piece | null)[] = Array(81).fill(null)
        SETUP.forEach((type, x) => {
                board[x] = { type, side: 'gote', promoted: false }
                board[72 + x] = { type, side: 'sente', promoted: false }
        })
        board[10] = { type: 'HI', side: 'gote', promoted: false }
        board[16] = { type: 'KA', side: 'gote', promoted: false }
        board[64] = { type: 'KA', side: 'sente', promoted: false }
        board[70] = { type: 'HI', side: 'sente', promoted: false }
        for (let x = 0; x < 9; x++) {
                board[18 + x] = { type: 'FU', side: 'gote', promoted: false }
                board[54 + x] = { type: 'FU', side: 'sente', promoted: false }
        }
        return { board, hands: { sente: [], gote: [] }, turn: 'sente', winner: null, last: -1 }
}

export const movable = (state: GameState, from: number): number[] => legalMoves(state, from)

export const droppable = (state: GameState, type: PieceType): number[] => {
        if (!state.hands[state.turn].includes(type)) return []
        const squares = dropSquares(state, type)
        if (type !== 'FU') return squares
        return squares.filter((to) => !isPawnDropMate(state, to))
}

export const promotion = (state: GameState, from: number, to: number): 'must' | 'can' | 'none' => {
        const piece = state.board[from]
        if (!piece) return 'none'
        if (piece.promoted || piece.type === 'KI' || piece.type === 'OU') return 'none'
        const depth = piece.side === 'sente' ? zOf(to) : 8 - zOf(to)
        if ((piece.type === 'FU' || piece.type === 'KY') && depth === 0) return 'must'
        if (piece.type === 'KE' && depth <= 1) return 'must'
        const inZone = (z: number) => (piece.side === 'sente' ? z <= 2 : z >= 6)
        if (inZone(zOf(from)) || inZone(zOf(to))) return 'can'
        return 'none'
}

const finish = (next: GameState, mover: Side): GameState => {
        if (hasAnyMove(next)) return next
        return { ...next, winner: mover }
}

export const move = (state: GameState, from: number, to: number, promote: boolean): GameState => {
        if (state.winner) return state
        const piece = state.board[from]
        if (!piece || piece.side !== state.turn) return state
        if (!legalMoves(state, from).includes(to)) return state
        const promo = promotion(state, from, to)
        if (promote && promo === 'none') return state
        if (!promote && promo === 'must') return state
        const board = state.board.slice()
        const hands = { sente: state.hands.sente.slice(), gote: state.hands.gote.slice() }
        const captured = board[to]
        if (captured) hands[state.turn].push(captured.type)
        board[to] = { type: piece.type, side: piece.side, promoted: piece.promoted || promote }
        board[from] = null
        return finish({ board, hands, turn: opponent(state.turn), winner: null, last: to }, state.turn)
}

export const drop = (state: GameState, type: PieceType, to: number): GameState => {
        if (state.winner) return state
        if (!droppable(state, type).includes(to)) return state
        const board = state.board.slice()
        const hands = { sente: state.hands.sente.slice(), gote: state.hands.gote.slice() }
        hands[state.turn].splice(hands[state.turn].indexOf(type), 1)
        board[to] = { type, side: state.turn, promoted: false }
        return finish({ board, hands, turn: opponent(state.turn), winner: null, last: to }, state.turn)
}

export const inCheck = (state: GameState, side: Side): boolean => inCheckBoard(state.board, side)
