import { initial, movable, droppable, promotion, move, drop } from '../game'
import { read, commit, statusOf } from './shogi'
import { CHARS, NAMES, cellOf, fileOf, rankOf, nameCell, charOf, renderRows, renderHand } from './text'
import type { PieceType } from '../const'
export const getBoard = async () => {
        const s = read()
        return {
                turn: s.turn,
                you: 'gote',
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
        if (s.turn !== 'gote') return { error: '今は先手(人間)の手番です' }
        const from = cellOf(from_file, from_rank)
        const to = cellOf(to_file, to_rank)
        const p = s.board[from]
        if (!p || p.side !== 'gote') return { error: `${nameCell(from)} にあなたの駒がありません` }
        const legal = movable(s, from)
        if (!legal.includes(to)) return { error: `${charOf(p)} は ${nameCell(to)} へ動かせません`, legal: legal.map(nameCell) }
        const kind = promotion(s, from, to)
        const taken = s.board[to]
        const next = move(s, from, to, kind === 'must' ? true : kind === 'can' && !!promote)
        if (next === s) return { error: '着手が拒否されました。get_board で観測し直してください' }
        commit(next, from)
        const note = `△${nameCell(to)}${charOf(p)}${next.board[to]!.promoted && !p.promoted ? '成' : ''}`
        return { ok: note, took: taken ? CHARS[taken.type] : '', status: statusOf(next) }
}
export const aiDrop = async ({ piece, to_file, to_rank }: any) => {
        const s = read()
        if (s.winner) return { error: '対局は終了しています', status: statusOf(s) }
        if (s.turn !== 'gote') return { error: '今は先手(人間)の手番です' }
        const type = NAMES[piece]
        if (!type) return { error: `駒名が不正です: ${piece}` }
        if (!s.hands.gote.includes(type)) return { error: `持ち駒に ${piece} がありません`, hand: renderHand(s.hands.gote) }
        const to = cellOf(to_file, to_rank)
        const legal = droppable(s, type)
        if (!legal.includes(to)) return { error: `${piece} は ${nameCell(to)} へ打てません`, legal: legal.map(nameCell) }
        const next = drop(s, type, to)
        if (next === s) return { error: '着手が拒否されました。get_board で観測し直してください' }
        commit(next, -1)
        return { ok: `△${nameCell(to)}${piece}打`, status: statusOf(next) }
}
export const resetGame = async () => {
        commit(initial(), -1)
        return { ok: '新しい対局を開始しました。先手は人間、後手はあなたです' }
}
export const humanMove = (from: number, to: number, promote: boolean) => {
        const s = read()
        if (s.winner || s.turn !== 'sente') return ''
        const p = s.board[from]
        const next = move(s, from, to, promote)
        if (next === s) return ''
        commit(next, from)
        return `▲${nameCell(to)}${charOf(p!)}${promote && !p!.promoted ? '成' : ''}`
}
export const humanDrop = (type: PieceType, to: number) => {
        const s = read()
        if (s.winner || s.turn !== 'sente') return ''
        const next = drop(s, type, to)
        if (next === s) return ''
        commit(next, -1)
        return `▲${nameCell(to)}${CHARS[type]}打`
}
