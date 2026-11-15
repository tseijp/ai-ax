import { dragEvent } from '../../../utils/event'
import { endAt, hideGuide, lineAt, metricsOf, ptOf, rectOf, showGuide, showHint, spanOfWidth, startOfRect, xOf } from './guide'
import { TRACKS } from '../../const'
import type { DragState } from '../../../utils/event'
import type { Box, Hint, Metrics } from './guide/types'
export interface Adjust {
        id: string
        start: number
        span: number
}
export interface ResizeResult {
        start?: number
        span?: number
        height?: number
        group?: Adjust
        others?: Adjust[]
        items?: { id: string; span: number }[]
}
export interface ResizeOpts {
        box: () => HTMLElement | null
        onStart?: () => void
        onPreview: (ghost: { h?: number } | null) => void
        onCommit: (r: ResizeResult) => void
}
export interface Resizer {
        left: DragState
        right: DragState
        bottom: DragState
        bottomLeft: DragState
        bottomRight: DragState
}
const allow = (e: Event) => {
        e.preventDefault()
        return true
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const containerOf = (node: HTMLElement): HTMLElement | null => {
        let c = node.closest('[data-container]') as HTMLElement | null
        while (c && (c.getAttribute('data-container') ?? '').includes(':')) c = (c.parentElement?.closest('[data-container]') as HTMLElement) ?? null
        return c
}
interface Range {
        id: string
        start: number
        end: number
        rect: Box
}
interface GridMemo {
        m: Metrics
        start: number
        end: number
        rect: Box
        group?: Range
        items?: { id: string; span: number }[]
        ranges: Range[]
}
const rangesOf = (root: HTMLElement, m: Metrics, self: HTMLElement): Range[] => {
        const sibs = (Array.from(root.querySelectorAll('[data-eid]')) as HTMLElement[]).filter((n) => n !== self && !self.contains(n) && !n.contains(self) && n.closest('[data-container]') === root)
        return sibs.map((n) => {
                const q = rectOf(n)
                const s = startOfRect(m, q.left)
                return { id: n.getAttribute('data-eid')!, start: s, end: s + spanOfWidth(m, q.width), rect: q }
        })
}
const beginX = (node: HTMLElement): GridMemo | null => {
        const root = containerOf(node)
        if (!root) return null
        const m = metricsOf(root)
        if (m.tracks < TRACKS) return null
        const rect = rectOf(node)
        const start = startOfRect(m, rect.left)
        const end = start + spanOfWidth(m, rect.width)
        const inner = node.closest('[data-container]') as HTMLElement | null
        const grouped = !!inner && (inner.getAttribute('data-container') ?? '').includes(':')
        if (!grouped) return { m, start, end, rect, ranges: rangesOf(root, m, node) }
        const gcell = inner!.closest('[data-eid]') as HTMLElement
        const gr = rectOf(gcell)
        const gs = startOfRect(m, gr.left)
        const group = { id: gcell.getAttribute('data-eid')!, start: gs, end: gs + spanOfWidth(m, gr.width), rect: gr }
        const items = rangesOf(inner!, m, node).map((q) => ({ id: q.id, span: q.end - q.start }))
        return { m, start, end, rect, group, items, ranges: rangesOf(root, m, gcell) }
}
const tickX = (g: GridMemo, edge: number, x: number): ResizeResult => {
        const occ = g.group ?? { start: g.start, end: g.end }
        if (edge > 0) {
                const nb = g.ranges.filter((q) => q.start >= occ.end).sort((a, b) => a.start - b.start)[0]
                const e = clamp(endAt(g.m, x), g.start + 1, Math.min(g.m.tracks, nb ? nb.end - 1 : g.m.tracks))
                const others = nb && e > nb.start ? [{ id: nb.id, start: e, span: nb.end - e }] : []
                const group = g.group && e > g.group.end ? { id: g.group.id, start: g.group.start, span: e - g.group.start } : undefined
                return { start: g.start, span: e - g.start, others, group, items: group ? g.items : undefined }
        }
        const lb = g.ranges.filter((q) => q.end <= occ.start).sort((a, b) => b.end - a.end)[0]
        const s = clamp(lineAt(g.m, x), Math.max(0, lb ? lb.start + 1 : 0), g.end - 1)
        const others = lb && s < lb.end ? [{ id: lb.id, start: lb.start, span: s - lb.start }] : []
        const group = g.group && s < g.group.start ? { id: g.group.id, start: s, span: g.group.end - s } : undefined
        return { start: s, span: g.end - s, others, group, items: group ? g.items : undefined }
}
const hintX = (g: GridMemo, edge: number, r: ResizeResult) => {
        showGuide(g.m)
        const x = edge > 0 ? xOf(g.m, r.start! + r.span!) - g.m.gap : xOf(g.m, r.start!)
        const list: Hint[] = [{ start: r.start!, span: r.span!, ...(g.group ? { top: g.rect.top, height: g.rect.height } : {}) }]
        if (r.group) list.push({ start: r.group.start, span: r.group.span, push: true, top: g.group!.rect.top, height: g.group!.rect.height })
        r.others?.forEach((o) => {
                const q = g.ranges.find((w) => w.id === o.id)
                list.push({ start: o.start, span: o.span, push: true, ...(g.group && q ? { top: q.rect.top, height: q.rect.height } : {}) })
        })
        showHint(g.m, list, x)
}
export const snapHeight = (raw: number): number => Math.max(40, Math.round(raw / 8) * 8)
const createDrag = (edge: number, vertical: boolean, opts: ResizeOpts): DragState => {
        const run = (d: DragState) => {
                const node = opts.box()
                if (!node) return
                if (d.isDragStart) {
                        opts.onStart?.()
                        d.memo = { g: edge ? beginX(node) : null, h: node.offsetHeight, res: null }
                }
                if (d.isDragStart || d.isDragging) {
                        const [px] = ptOf(d.value[0], d.value[1])
                        const [, my] = ptOf(d.movement[0], d.movement[1])
                        const res: ResizeResult = {}
                        if (d.memo.g) Object.assign(res, tickX(d.memo.g, edge, px))
                        if (vertical) res.height = snapHeight(d.memo.h + my)
                        d.memo.res = res
                        if (d.memo.g) hintX(d.memo.g, edge, res)
                        if (vertical) opts.onPreview({ h: res.height })
                        return
                }
                if (d.isDragEnd) {
                        hideGuide()
                        if (d.memo.res) opts.onCommit(d.memo.res)
                }
        }
        const d: DragState = dragEvent(() => run(d), allow)
        return d
}
export const createResizer = (opts: ResizeOpts): Resizer => ({
        left: createDrag(-1, false, opts),
        right: createDrag(1, false, opts),
        bottom: createDrag(0, true, opts),
        bottomLeft: createDrag(-1, true, opts),
        bottomRight: createDrag(1, true, opts),
})
