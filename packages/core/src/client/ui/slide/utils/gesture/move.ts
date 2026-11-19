import { dragEvent } from '../../../utils/event'
import { colAt, edgeLine, eidOf, hideGuide, kidsOf, listSpot, metricsOf, nextSection, ptOf, rectOf, showGuide, showHint, showLine, spanOfWidth, startOfRect } from './guide'
import { mobileCtx } from './mobile/utils'
import { mobileSpot } from './mobile/rule'
import { TRACKS } from '../../const'
let compress: (spans: number[]) => number[] = (spans) => spans
import type { DragState } from '../../../utils/event'
import type { Hint, ItemSpot, Mark, Metrics, Probe } from './guide/types'
export type { Adjust, ItemSpot } from './guide/types'
export interface MoveOpts {
        box: () => HTMLElement | null
        onStart?: () => void
        onEnd: (spot: ItemSpot | null, moved: boolean) => unknown
        canStart?: (e: Event) => boolean
        probe?: (sx: number, sy: number, box: HTMLElement) => Probe
}
export interface SectionMoveOpts {
        box: () => HTMLElement | null
        onStart?: () => void
        onEnd: (before: string | undefined, moved: boolean) => unknown
}
export interface CellDragOpts {
        squeeze?: (spans: number[]) => number[]
        box: () => HTMLElement | null
        key: string
        parentKey?: string
        kind: string
        locked?: boolean
        grabbed?: () => boolean
        onStart?: (id: string) => void
        onEnd: (spot: ItemSpot, id: string) => unknown
        onPick: (id: string) => unknown
}
const hold = (node: HTMLElement, d: DragState) => {
        const sc = node.closest('.overflow-y-auto') as HTMLElement | null
        if (sc) sc.style.overflowX = 'hidden'
        d.memo.sc = sc
        d.memo.sc0 = sc?.scrollTop ?? 0
}
const lift = (node: HTMLElement, d: DragState) => {
        const [mx, my] = ptOf(d.movement[0], d.movement[1])
        const sc = d.memo.sc as HTMLElement | null
        const dy = sc ? sc.scrollTop - d.memo.sc0 : 0 // @MEMO movement は pointer 移動量のみで drag 中の scroll に追従しないため、開始時 scrollTop との差分を縦成分へ加算して item を pointer に追従させる
        const k = node.offsetWidth ? node.getBoundingClientRect().width / node.offsetWidth || 1 : 1
        node.style.transform = `translate(${mx / k}px, ${(my + dy) / k}px)`
        node.style.zIndex = '30'
        node.style.pointerEvents = 'none'
}
const drop = (node: HTMLElement, sc?: HTMLElement | null) => {
        node.style.transform = ''
        node.style.zIndex = ''
        node.style.pointerEvents = ''
        if (sc) sc.style.overflowX = ''
}
const autoScroll = (node: HTMLElement, sx: number, sy: number) => {
        const sc = node.closest('.overflow-y-auto') as HTMLElement | null
        if (!sc) return
        const [, ly] = ptOf(sx, sy)
        const r = rectOf(sc)
        if (ly < r.top + 70) sc.scrollTop -= 14
        if (ly > r.bottom - 70) sc.scrollTop += 14
}
const styleOf: Record<string, string> = {
        top: '0 -2px 0 0 #4185f4',
        bottom: '0 2px 0 0 #4185f4',
        in: 'inset 0 0 0 2px #4185f4',
}
const mark = (d: DragState, list: Mark[]) => {
        const prev: HTMLElement[] = d.memo.marks ?? []
        prev.forEach((n) => !list.some(([m]) => m === n) && (n.style.boxShadow = ''))
        list.forEach(([n, side]) => (n.style.boxShadow = styleOf[side] ?? ''))
        d.memo.marks = list.map(([n]) => n)
}
const stackSpot = (root: HTMLElement, box: HTMLElement, m: Metrics, target: { n: HTMLElement; eid: string }, side: 'top' | 'bottom'): Probe => {
        const sid = root.getAttribute('data-container')!
        const inner = target.n.querySelector(`[data-container="${sid}:${target.eid}"]`) as HTMLElement | null
        if (!inner) return { spot: { kind: 'wrap', target: `${sid}:${target.eid}`, side }, marks: [], grid: m, line: edgeLine(rectOf(target.n), side) }
        return { ...listSpot(inner, box, side === 'top' ? -Infinity : Infinity), grid: m }
}
const gridSpot = (root: HTMLElement, box: HTMLElement, x: number, y: number, flat = false): Probe => {
        const sid = root.getAttribute('data-container')!
        const m = metricsOf(root)
        const nodes = Array.from(root.querySelectorAll('[data-eid]')) as HTMLElement[]
        const kids = nodes.filter((n) => n !== box && !box.contains(n) && n.closest('[data-container]') === root)
        if (kids.length + 1 > TRACKS) return { spot: null, marks: [] }
        const span0 = spanOfWidth(m, rectOf(box).width)
        const ranges = kids.map((n) => {
                const r = rectOf(n)
                return { n, r, eid: eidOf(n)!, start: startOfRect(m, r.left), span: spanOfWidth(m, r.width) }
        })
        const rr = rectOf(root)
        const sec = root.closest('[data-sec]') as HTMLElement | null
        const topmost = ranges.length ? Math.min(...ranges.map((q) => q.r.top)) : m.top
        const bottommost = ranges.length ? Math.max(...ranges.map((q) => q.r.bottom)) : m.top + m.height
        if (!flat && sec && y < (rr.top + topmost) / 2) return { spot: { kind: 'section', before: sid }, marks: [], grid: m, line: edgeLine(rectOf(sec), 'top') }
        if (!flat && sec && y > (rr.bottom + bottommost) / 2) return { spot: { kind: 'section', before: nextSection(sec) }, marks: [], grid: m, line: edgeLine(rectOf(sec), 'bottom') }
        const at = ranges.find((q) => !q.n.contains(box) && x >= q.r.left && x <= q.r.right && y >= q.r.top && y <= q.r.bottom)
        if (at && !flat) {
                const dx = (x - (at.r.left + at.r.right) / 2) / at.r.width
                const dy = (y - (at.r.top + at.r.bottom) / 2) / at.r.height
                if (Math.abs(dy) > Math.abs(dx)) return stackSpot(root, box, m, at, dy < 0 ? 'top' : 'bottom')
        }
        if (!at && !flat) {
                const beside = ranges.filter((q) => y >= q.r.top && y <= q.r.bottom).map((q) => (x < q.r.left ? q.r.left - x : x > q.r.right ? x - q.r.right : 0))
                const dx = beside.length ? Math.min(...beside) : Infinity
                const over = ranges.find((q) => x >= q.r.left && x <= q.r.right && y > q.r.bottom)
                if (over && y - over.r.bottom <= dx) return stackSpot(root, box, m, over, 'bottom')
                const under = ranges.find((q) => x >= q.r.left && x <= q.r.right && y < q.r.top)
                if (under && under.r.top - y <= dx) return stackSpot(root, box, m, under, 'top')
        }
        const leftR = ranges.filter((q) => (q.r.left + q.r.right) / 2 < x).sort((a, b) => a.start - b.start)
        const rightR = ranges.filter((q) => (q.r.left + q.r.right) / 2 >= x).sort((a, b) => a.start - b.start)
        const total = ranges.reduce((a, q) => a + q.span, 0) + span0
        const placed: { q: (typeof ranges)[number]; start: number; span: number }[] = []
        let mine = { start: 0, span: span0 }
        if (total <= m.tracks) {
                const sumL = leftR.reduce((a, q) => a + q.span, 0)
                const sumR = rightR.reduce((a, q) => a + q.span, 0)
                const want = Math.max(0, Math.min(m.tracks - span0, colAt(m, x) - Math.floor(span0 / 2)))
                const s = Math.max(sumL, Math.min(want, m.tracks - span0 - sumR))
                mine = { start: s, span: span0 }
                let cur = s + span0
                rightR.forEach((q) => {
                        const ns = Math.max(q.start, cur)
                        placed.push({ q, start: ns, span: q.span })
                        cur = ns + q.span
                })
                cur = s
                ;[...leftR].reverse().forEach((q) => {
                        const ne = Math.min(q.start + q.span, cur)
                        placed.push({ q, start: ne - q.span, span: q.span })
                        cur = ne - q.span
                })
        } else {
                const spans = compress([...leftR.map((q) => q.span), span0, ...rightR.map((q) => q.span)])
                let cur = 0
                const seq: ((typeof ranges)[number] | null)[] = [...leftR, null, ...rightR]
                seq.forEach((q, i) => {
                        const item = { start: cur, span: spans[i] }
                        cur += spans[i]
                        if (q) placed.push({ q, ...item })
                        if (!q) mine = item
                })
        }
        const changed = placed.filter((p) => p.start !== p.q.start || p.span !== p.q.span)
        const others = placed.map((p) => ({ id: p.q.eid, start: p.start, span: p.span }))
        const spot: ItemSpot = { kind: 'place', container: sid, start: mine.start, span: mine.span, others }
        const hints: Hint[] = [{ ...mine }]
        changed.forEach((p) => hints.push({ start: p.start, span: p.span, push: true }))
        const lastL = leftR[leftR.length - 1]
        const firstR = rightR[0]
        const lx = lastL && firstR ? (lastL.r.right + firstR.r.left) / 2 : lastL ? lastL.r.right + m.gap / 2 : firstR ? firstR.r.left - m.gap / 2 : 0
        const top = Math.min(lastL?.r.top ?? Infinity, firstR?.r.top ?? Infinity)
        const lh = Math.max(lastL?.r.height ?? 0, firstR?.r.height ?? 0)
        const line = changed.length && (lastL || firstR) ? { left: lx - 3, top: top === Infinity ? m.top : top, width: 6, height: lh || m.height } : undefined
        return { spot, marks: [], grid: m, hints, line }
}
const stackAt = (sx: number, sy: number, box: HTMLElement): HTMLElement[] => {
        const zone = document.querySelector('[data-zoom]') as HTMLElement | null
        return (document.elementsFromPoint(sx, sy) as HTMLElement[]).filter((n) => n !== box && !box.contains(n) && (!zone || zone.contains(n)))
}
const edgeSpot = (sec: HTMLElement, y: number): Probe => {
        const r = rectOf(sec)
        const topHalf = y < r.top + r.height / 2
        const before = topHalf ? (sec.getAttribute('data-sec') ?? undefined) : nextSection(sec)
        return { spot: { kind: 'section', before }, marks: [], line: edgeLine(r, topHalf ? 'top' : 'bottom') }
}
export const itemSpot = (sx: number, sy: number, box: HTMLElement): Probe => {
        const stack = stackAt(sx, sy, box)
        const container = stack.find((n) => n.matches && n.matches('[data-container]')) ?? null
        const sec = stack.find((n) => n.matches && n.matches('[data-sec]')) ?? null
        const [x, y] = ptOf(sx, sy)
        const inner = container && container.getAttribute('data-container')!.includes(':') ? container : null
        const root = inner ? ((inner.parentElement?.closest('[data-container]') as HTMLElement) ?? null) : (container ?? (sec?.querySelector('[data-container]') as HTMLElement) ?? null)
        if (root && metricsOf(root).tracks < TRACKS) return mobileSpot(mobileCtx(root, inner, sec ?? (root.closest('[data-sec]') as HTMLElement), box, y)) // @MEMO SP (12 列未満) だけ mobile/ の rule 表で決定。以降の分岐は PC / 90 度回転共通
        if (inner && !root) return listSpot(inner, box, y)
        if (inner) {
                let kid: HTMLElement | undefined
                let min = Infinity
                for (const n of kidsOf(inner, box)) {
                        const q = rectOf(n)
                        const gap = y < q.top ? q.top - y : y > q.bottom ? y - q.bottom : 0
                        if (gap < min) {
                                min = gap
                                kid = n
                        }
                }
                const r = kid ? rectOf(kid) : undefined
                const horizontal = r && Math.abs((x - (r.left + r.right) / 2) / r.width) >= Math.abs((y - (r.top + r.bottom) / 2) / r.height)
                if (horizontal) return gridSpot(root!, box, x, y, true)
                return { ...listSpot(inner, box, y), grid: metricsOf(root!) }
        }
        if (root) return gridSpot(root, box, x, y)
        if (sec) return edgeSpot(sec, y)
        return { spot: null, marks: [] }
}
export const sectionSpot = (sx: number, sy: number, box: HTMLElement): Probe => {
        const sec = stackAt(sx, sy, box).find((n) => n.matches && n.matches('[data-sec]'))
        if (!sec) return { spot: null, marks: [] }
        return edgeSpot(sec, ptOf(sx, sy)[1])
}
export const createItemDrag = (opts: MoveOpts): DragState => {
        const can = (e: Event) => {
                if (opts.canStart && !opts.canStart(e)) return false
                e.preventDefault()
                return true
        }
        const run = (d: DragState) => {
                if (d.isDragStart) opts.onStart?.()
                const node = opts.box()
                if (!node) return
                if (d.isDragStart) {
                        d.memo = { marks: [], spot: null, moved: false }
                        hold(node, d)
                }
                if (d.isDragging) {
                        lift(node, d)
                        autoScroll(node, d.value[0], d.value[1])
                        const t = (opts.probe ?? itemSpot)(d.value[0], d.value[1], node)
                        if (t.grid) {
                                showGuide(t.grid)
                                showHint(t.grid, t.hints ?? [])
                        }
                        showLine(t.line ?? null)
                        mark(d, t.marks)
                        d.memo.spot = t.spot
                        d.memo.moved = Math.abs(d.movement[0]) + Math.abs(d.movement[1]) > 8
                }
                if (d.isDragEnd) {
                        mark(d, [])
                        hideGuide()
                        const sc = d.memo.sc
                        const after = opts.onEnd(d.memo.spot, !!d.memo.moved)
                        Promise.resolve(after).then(() => requestAnimationFrame(() => drop(node, sc)))
                }
        }
        const d: DragState = dragEvent(() => run(d), can)
        return d
}
const bodyDraggable = (k: string) => k === 'image' || k === 'carousel' || k === 'spacer'
export const createCellDrag = ({ box, key, parentKey, kind, locked, grabbed, onStart, onEnd, onPick, squeeze }: CellDragOpts): { grip: DragState; body: DragState } => {
        if (squeeze) compress = squeeze
        let asGroup = false // @MEMO 縦並びごと掴むかは drag 開始時に確定して固定する (onStart の選択変更で drag 中に掴む対象が揺れないように)
        const start = () => {
                asGroup = !!parentKey && !!grabbed?.()
                onStart?.(asGroup ? parentKey! : key)
        }
        const node = () => {
                const own = box()
                if (!own || !asGroup) return own
                return ((own.closest('[data-container]')?.closest('[data-eid]') as HTMLElement) ?? own) as HTMLElement
        }
        const commit = (spot: ItemSpot | null, moved: boolean) => {
                if (!moved || !spot) return
                return onEnd(spot, asGroup ? parentKey! : key)
        }
        const canStart = (e: any) => {
                const t = e.target as HTMLElement
                if (t.closest('[data-eid]') !== box()) return false
                if (t.closest('button, a, [contenteditable], [data-frame]')) return false
                if (!t.closest('[data-body]')) return false
                if (locked) return false
                return bodyDraggable(kind) && e.pointerType === 'mouse'
        }
        return { grip: createItemDrag({ box: node, onStart: start, onEnd: commit }), body: createItemDrag({ box: node, onStart: start, onEnd: (spot, moved) => (moved ? commit(spot, moved) : onPick(key)), canStart }) }
}
export const createSectionDrag = (opts: SectionMoveOpts): DragState => createItemDrag({ box: opts.box, probe: sectionSpot, onStart: opts.onStart, onEnd: (spot, moved) => spot?.kind === 'section' && opts.onEnd(spot.before, moved) })
