import { movable, droppable, promotion } from './game'
import { atom, setAtom } from './core/share/atom'
import { read } from './core/tree'
import { humanMove, humanDrop } from './core/acts'
import { play, actor } from './room/play'
import { CELL_W, CELL_D, GRID_W, GRID_D } from './scene/const'
import type { PieceType, Side } from './game'
export const selAtom = atom<number | PieceType | null>(null)
export const hiAtom = atom<number[]>([])
export const pendingAtom = atom<{ from: number; to: number } | null>(null)
const clear = () => {
        setAtom(selAtom, null)
        setAtom(hiAtom, [])
}
const finishMove = (from: number, to: number) => {
        const s = read()
        const kind = promotion(s, from, to)
        clear()
        if (kind === 'can') return setAtom(pendingAtom, { from, to })
        play.after(humanMove(actor(s) as Side, from, to, kind === 'must'))
}
const finishDrop = (type: PieceType, to: number) => {
        clear()
        play.after(humanDrop(actor(read()) as Side, type, to))
}
const clickCell = (i: number) => {
        const s = read()
        const mine = actor(s)
        if (s.winner || s.turn !== mine || pendingAtom.value) return
        const sel = selAtom.value
        if (typeof sel === 'string' && hiAtom.value.includes(i)) return finishDrop(sel, i)
        if (typeof sel === 'number' && hiAtom.value.includes(i)) return finishMove(sel, i)
        const p = s.board[i]
        if (p && p.side === mine) {
                setAtom(selAtom, i)
                setAtom(hiAtom, movable(s, i))
                return
        }
        clear()
}
const clickHand = (type: PieceType, side: Side) => {
        const s = read()
        const mine = actor(s)
        if (s.winner || s.turn !== mine || side !== mine || pendingAtom.value) return
        if (!s.hands[mine].includes(type)) return
        setAtom(selAtom, type)
        setAtom(hiAtom, droppable(s, type))
}
export const choosePromote = (promote: boolean) => {
        const pend = pendingAtom.value
        setAtom(pendingAtom, null)
        if (pend) play.after(humanMove(actor(read()) as Side, pend.from, pend.to, promote))
}
export const pickCell = (i: number) => (e: any) => {
        e.stopPropagation()
        clickCell(i)
}
export const pickHand = (type: PieceType, side: Side) => (e: any) => {
        e.stopPropagation()
        clickHand(type, side)
}
export const pickBoard = (e: any) => {
        e.stopPropagation()
        const x = Math.floor((e.point.x + GRID_W / 2) / CELL_W)
        const z = Math.floor((e.point.z + GRID_D / 2) / CELL_D)
        if (x < 0 || x > 8 || z < 0 || z > 8) return clickCell(-1)
        clickCell(z * 9 + x)
}
