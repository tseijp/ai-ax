import { eidOf, kidsOf, listSpot, nextSection, edgeLine, rectOf, slotOf } from '../guide' // @MEMO PC / 90 度回転の移動先判定は move.ts (itemSpot / gridSpot)、共有語彙は guide.ts にあり再実装しないこと。SP 対応をやめる場合は gesture/mobile/ ごと削除し move.ts の mobileSpot 分岐 1 行を消す
import type { Probe } from '../guide/types'
export interface MobileCtx {
        sid: string
        root: HTMLElement
        inner: HTMLElement | null
        sec: HTMLElement | null
        box: HTMLElement
        y: number
        edge: '' | 'top' | 'bottom'
        own: string
        above: HTMLElement | null
        below: HTMLElement | null
}
const cellsOf = (root: HTMLElement, box: HTMLElement): HTMLElement[] => {
        const nodes = Array.from(root.querySelectorAll('[data-eid]')) as HTMLElement[]
        return nodes.filter((n) => n !== box && !box.contains(n) && n.closest('[data-container]') === root)
}
export const mobileCtx = (root: HTMLElement, inner: HTMLElement | null, sec: HTMLElement | null, box: HTMLElement, y: number): MobileCtx => {
        const sid = root.getAttribute('data-container')!
        const pkey = (box.closest('[data-container]') as HTMLElement | null)?.getAttribute('data-container') ?? ''
        const own = pkey.includes(':') ? pkey : ''
        const kids = cellsOf(root, box)
        const index = slotOf(kids, y)
        const rr = rectOf(root)
        const tops = kids.map((n) => rectOf(n).top)
        const bottoms = kids.map((n) => rectOf(n).bottom)
        const topmost = tops.length ? Math.min(...tops) : rr.top
        const bottommost = bottoms.length ? Math.max(...bottoms) : rr.bottom
        let edge: MobileCtx['edge'] = ''
        if (sec && y < (rr.top + topmost) / 2) edge = 'top'
        if (sec && y > (rr.bottom + bottommost) / 2) edge = 'bottom'
        return { sid, root, inner, sec, box, y, edge, own, above: kids[index - 1] ?? null, below: kids[index] ?? null }
}
const groupRoot = (cell: HTMLElement) => cell.querySelector('[data-container]') as HTMLElement | null
const keyOf = (c: MobileCtx, cell: HTMLElement) => `${c.sid}:${eidOf(cell)}`
export const overEdge = (c: MobileCtx) => c.edge !== ''
export const dragsGroup = (c: MobileCtx) => !!c.box.querySelector('[data-container]')
export const overGroup = (c: MobileCtx) => {
        if (!c.inner) return false
        if ((c.inner.getAttribute('data-container') ?? '') === c.own) return true
        const kids = kidsOf(c.inner, c.box)
        const index = slotOf(kids, c.y)
        return index > 0 && index < kids.length
}
export const aboveIsOwn = (c: MobileCtx) => !!c.above && keyOf(c, c.above) === c.own
export const belowIsOwn = (c: MobileCtx) => !!c.below && keyOf(c, c.below) === c.own
export const aboveIsGroup = (c: MobileCtx) => !!c.above && !!groupRoot(c.above)
export const belowIsGroup = (c: MobileCtx) => !!c.below && !!groupRoot(c.below)
export const aboveIs = (c: MobileCtx) => !!c.above
export const belowIs = (c: MobileCtx) => !!c.below
export const anyCase = () => true
export const intoSection = (c: MobileCtx): Probe => ({ spot: { kind: 'section', before: c.edge === 'top' ? c.sid : nextSection(c.sec!) }, marks: [], line: edgeLine(rectOf(c.sec!), c.edge as 'top' | 'bottom') })
export const asRow = (c: MobileCtx): Probe => listSpot(c.root, c.box, c.y)
export const intoOver = (c: MobileCtx): Probe => listSpot(c.inner!, c.box, c.y)
export const intoAboveTail = (c: MobileCtx): Probe => listSpot(groupRoot(c.above!)!, c.box, Infinity)
export const intoBelowHead = (c: MobileCtx): Probe => listSpot(groupRoot(c.below!)!, c.box, -Infinity)
export const wrapAbove = (c: MobileCtx): Probe => ({ spot: { kind: 'wrap', target: keyOf(c, c.above!), side: 'bottom' }, marks: [], line: edgeLine(rectOf(c.above!), 'bottom') })
export const wrapBelow = (c: MobileCtx): Probe => ({ spot: { kind: 'wrap', target: keyOf(c, c.below!), side: 'top' }, marks: [], line: edgeLine(rectOf(c.below!), 'top') })
