import { initial, movable, droppable, promotion, move, drop } from '../game'
import { read, commit } from './tree'
import { aiSide, statusOf, MARKS, LABELS } from './side'
import { CHARS, NAMES, cellOf, fileOf, rankOf, nameCell, charOf, renderRows, renderHand } from './text'
import type { PieceType, Side } from '../game'
export const getBoard = async () => {
        const s = read()
        return {
                turn: s.turn,
                you: aiSide(),
                status: statusOf(s),
                files: '9 8 7 6 5 4 3 2 1',
                board: renderRows(s),
                senteHand: renderHand(s.hands.sente),
                goteHand: renderHand(s.hands.gote),
                last: s.last < 0 ? '' : nameCell(s.last),
        }
}
export const getMoves = async ({ file, rank }: any) => {
        const s = read()
        const from = cellOf(file, rank)
        const p = s.board[from]
        if (!p) return { error: `${nameCell(from)} に駒がありません` }
        if (p.side !== s.turn) return { error: `${nameCell(from)} の ${charOf(p)} は手番側の駒ではありません` }
        return { piece: charOf(p), moves: movable(s, from).map((to) => ({ to: nameCell(to), file: fileOf(to), rank: rankOf(to), promote: promotion(s, from, to) })) }
}
export const aiMove = async ({ from_file, from_rank, to_file, to_rank, promote }: any) => {
        const s = read()
        if (s.winner) return { error: '対局は終了しています', status: statusOf(s) }
        if (s.turn !== aiSide()) return { error: '今は相手(人間)の手番です' }
        const from = cellOf(from_file, from_rank)
        const to = cellOf(to_file, to_rank)
        const p = s.board[from]
        if (!p || p.side !== aiSide()) return { error: `${nameCell(from)} にあなたの駒がありません` }
        const legal = movable(s, from)
        if (!legal.includes(to)) return { error: `${charOf(p)} は ${nameCell(to)} へ動かせません`, legal: legal.map(nameCell) }
        const kind = promotion(s, from, to)
        const next = move(s, from, to, kind === 'must' ? true : kind === 'can' && !!promote)
        if (next === s) return { error: '着手が拒否されました。get_board で観測し直してください' }
        commit(next, from)
        const note = `${MARKS[aiSide()]}${nameCell(to)}${charOf(p)}${next.board[to]!.promoted && !p.promoted ? '成' : ''}`
        return { ok: note, took: s.board[to] ? CHARS[s.board[to]!.type] : '', status: statusOf(next) }
}
export const aiDrop = async ({ piece, to_file, to_rank }: any) => {
        const s = read()
        if (s.winner) return { error: '対局は終了しています', status: statusOf(s) }
        if (s.turn !== aiSide()) return { error: '今は相手(人間)の手番です' }
        const type = NAMES[piece]
        if (!type) return { error: `駒名が不正です: ${piece}` }
        if (!s.hands[aiSide()].includes(type)) return { error: `持ち駒に ${piece} がありません`, hand: renderHand(s.hands[aiSide()]) }
        const to = cellOf(to_file, to_rank)
        const legal = droppable(s, type)
        if (!legal.includes(to)) return { error: `${piece} は ${nameCell(to)} へ打てません`, legal: legal.map(nameCell) }
        const next = drop(s, type, to)
        if (next === s) return { error: '着手が拒否されました。get_board で観測し直してください' }
        commit(next, -1)
        return { ok: `${MARKS[aiSide()]}${nameCell(to)}${piece}打`, status: statusOf(next) }
}
export const resetGame = async () => {
        commit(initial(), -1)
        return { ok: `新しい対局を開始しました。あなたは${LABELS[aiSide()]}です` }
}
export const humanMove = (side: Side, from: number, to: number, promote: boolean) => {
        const s = read()
        if (s.winner || s.turn !== side) return ''
        const p = s.board[from]
        const next = move(s, from, to, promote)
        if (next === s) return ''
        commit(next, from)
        return `${MARKS[side]}${nameCell(to)}${charOf(p!)}${promote && !p!.promoted ? '成' : ''}`
}
export const humanDrop = (side: Side, type: PieceType, to: number) => {
        const s = read()
        if (s.winner || s.turn !== side) return ''
        const next = drop(s, type, to)
        if (next === s) return ''
        commit(next, -1)
        return `${MARKS[side]}${nameCell(to)}${CHARS[type]}打`
}
