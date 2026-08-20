import { movable, droppable, promotion, inCheck } from './game'
import { atom, setAtom } from './core/share/atom'
import { read } from './core/tree'
import { humanMove, humanDrop } from './core/acts'
import { play, actor } from './room/play'
import { standCenter } from './scene/model'
import { CELL_W, CELL_D, GRID_W, GRID_D, BOARD_W, BOARD_D, BOARD_H, STAND_SIZE, STAND_TOP } from './scene/const'
import type { GameState, PieceType, Side } from './game'
import type { LayoutMode } from './scene/const'
export const selAtom = atom<number | PieceType | null>(null)
export const hiAtom = atom<number[]>([])
export const hoverAtom = atom(false)
export const pendingAtom = atom<{ from: number; to: number } | null>(null)
export const boardHints = (s: GameState, sel: number | PieceType | null, hi: number[], hover: boolean): number[] => {
        if (!hover) return []
        if (sel !== null) return hi
        const ou = s.board.findIndex((p) => p && p.side === s.turn && p.type === 'OU')
        const esc = ou >= 0 && inCheck(s, s.turn) ? movable(s, ou) : []
        return s.last >= 0 ? [...esc, s.last] : esc
}
const clear = () => {
        setAtom(selAtom, null)
        setAtom(hiAtom, [])
        document.body.style.cursor = ''
}
const pickable = (s: GameState, ok: boolean) => {
        const idle = !s.winner && !pendingAtom.value
        document.body.style.cursor = idle && ok ? 'pointer' : ''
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
        if (sel === i) return clear()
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
        if (selAtom.value === type) return clear()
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
let seen = true
export const trackPointer = (on: boolean) => (e: any) => {
        if (e.pointerType === 'mouse') seen = on
}
const hitY = (ray: any, y: number): [number, number] => {
        const t = (y - ray.origin.y) / ray.direction.y
        return [ray.origin.x + ray.direction.x * t, ray.origin.z + ray.direction.z * t]
}
const inRect = (x: number, z: number, cx: number, cz: number, w: number, d: number) => Math.abs(x - cx) <= w / 2 && Math.abs(z - cz) <= d / 2
export const hoverScan = (s: any, mode: LayoutMode) => {
        s.raycaster.setFromCamera(s.pointer, s.camera)
        const [bx, bz] = hitY(s.raycaster.ray, BOARD_H)
        const [tx, tz] = hitY(s.raycaster.ray, STAND_TOP)
        const [sx, , sz] = standCenter('sente', mode)
        const [gx, , gz] = standCenter('gote', mode)
        const pad = STAND_SIZE + CELL_W
        const on = seen && (inRect(bx, bz, 0, 0, BOARD_W, BOARD_D) || inRect(tx, tz, sx, sz, pad, pad) || inRect(tx, tz, gx, gz, pad, pad))
        if (hoverAtom.value !== on) setAtom(hoverAtom, on)
}
export const overCell = (i: number) => () => {
        const s = read()
        const mine = actor(s)
        const p = s.board[i]
        pickable(s, s.turn === mine && !!p && p.side === mine && movable(s, i).length > 0)
}
export const overHand = (type: PieceType, side: Side) => () => {
        const s = read()
        const mine = actor(s)
        pickable(s, s.turn === mine && side === mine && droppable(s, type).length > 0)
}
export const outPiece = () => {
        document.body.style.cursor = ''
}
export const pickBoard = (e: any) => {
        e.stopPropagation()
        const x = Math.floor((e.point.x + GRID_W / 2) / CELL_W)
        const z = Math.floor((e.point.z + GRID_D / 2) / CELL_D)
        if (x < 0 || x > 8 || z < 0 || z > 8) return clickCell(-1)
        clickCell(z * 9 + x)
}
