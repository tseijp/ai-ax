import { movable, droppable, promotion } from './game'
import { atom, setAtom } from './utils/share/atom'
import { read } from './utils/shogi'
import { humanMove, humanDrop } from './utils/acts'
import { renderRows, renderHand } from './utils/text'
import { sendChat } from './actions'
import { CELL_W, CELL_D, GRID_W, GRID_D } from './const'
import type { PieceType } from './const'
export const selAtom = atom<number | PieceType | null>(null)
export const hiAtom = atom<number[]>([])
export const pendingAtom = atom<{ from: number; to: number } | null>(null)
const clear = () => {
        setAtom(selAtom, null)
        setAtom(hiAtom, [])
}
const send = (kifu: string) => {
        if (!kifu) return
        const s = read()
        const state = ['現在の盤面 (9筋→1筋):', ...renderRows(s), `先手持駒: ${renderHand(s.hands.sente)}`, `後手持駒: ${renderHand(s.hands.gote)}`].join('\n')
        if (s.winner === 'sente') return void sendChat({ prompt: `${kifu} と指しました。これで詰みのはずです。\n${state}\n投了の一言をどうぞ。` })
        void sendChat({ prompt: `${kifu} と指しました。あなたの番です。\n${state}` })
}
const finishMove = (from: number, to: number) => {
        const kind = promotion(read(), from, to)
        clear()
        if (kind === 'can') return setAtom(pendingAtom, { from, to })
        send(humanMove(from, to, kind === 'must'))
}
const finishDrop = (type: PieceType, to: number) => {
        clear()
        send(humanDrop(type, to))
}
export const clickCell = (i: number) => {
        const s = read()
        if (s.winner || s.turn !== 'sente' || pendingAtom.value) return
        const sel = selAtom.value
        if (typeof sel === 'string' && hiAtom.value.includes(i)) return finishDrop(sel, i)
        if (typeof sel === 'number' && hiAtom.value.includes(i)) return finishMove(sel, i)
        const p = s.board[i]
        if (p && p.side === 'sente') {
                setAtom(selAtom, i)
                setAtom(hiAtom, movable(s, i))
                return
        }
        clear()
}
export const clickHand = (type: PieceType) => {
        const s = read()
        if (s.winner || s.turn !== 'sente' || pendingAtom.value) return
        if (!s.hands.sente.includes(type)) return
        setAtom(selAtom, type)
        setAtom(hiAtom, droppable(s, type))
}
export const choosePromote = (promote: boolean) => {
        const pend = pendingAtom.value
        setAtom(pendingAtom, null)
        if (pend) send(humanMove(pend.from, pend.to, promote))
}
export const pickCell = (i: number) => (e: any) => {
        e.stopPropagation()
        clickCell(i)
}
export const pickHand = (type: PieceType) => (e: any) => {
        e.stopPropagation()
        clickHand(type)
}
export const pickBoard = (e: any) => {
        e.stopPropagation()
        const x = Math.floor((e.point.x + GRID_W / 2) / CELL_W)
        const z = Math.floor((e.point.z + GRID_D / 2) / CELL_D)
        if (x < 0 || x > 8 || z < 0 || z > 8) return clickCell(-1)
        clickCell(z * 9 + x)
}
export const submitAsk = (e: any) => {
        e.preventDefault()
        const text = e.currentTarget.q.value.trim()
        e.currentTarget.q.value = ''
        if (text) void sendChat({ prompt: text })
}
