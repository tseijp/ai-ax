import { TRACKS } from '../../const'
export interface Metrics {
        left: number
        top: number
        width: number
        height: number
        colw: number
        gap: number
        tracks: number
}
export interface Hint {
        start: number
        span: number
        push?: boolean
        top?: number
        height?: number
}
export interface Seg {
        left: number
        top: number
        width: number
        height: number
}
export interface Box extends Seg {
        right: number
        bottom: number
}
export interface Adjust {
        id: string
        start: number
        span?: number
}
export type ItemSpot = { kind: 'place'; container: string; start: number; span?: number; others?: Adjust[] } | { kind: 'into'; container: string; before?: string } | { kind: 'wrap'; target: string; side: 'top' | 'bottom' } | { kind: 'section'; before?: string }
export type Mark = [HTMLElement, string]
export interface Probe {
        spot: ItemSpot | null
        marks: Mark[]
        grid?: Metrics
        hints?: Hint[]
        line?: Seg
}
let rotated = false // @MEMO 90 度回転拡大表示の対応はこの lens (ptOf / rectOf / toScreen) と client.tsx の ZoomView / [data-zoom] のみ。回転をやめる場合はここを恒等化し data-zoom を grep して削除
export const setRotated = (v: boolean) => (rotated = v)
export const ptOf = (x: number, y: number): [number, number] => (rotated ? [y, -x] : [x, y])
export const rectOf = (n: Element): Box => {
        const r = n.getBoundingClientRect()
        if (!rotated) return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }
        return { left: r.top, top: -r.right, right: r.bottom, bottom: -r.left, width: r.height, height: r.width }
}
const toScreen = (s: Seg): Seg => (rotated ? { left: -(s.top + s.height), top: s.left, width: s.height, height: s.width } : s)
export const metricsOf = (container: HTMLElement): Metrics => {
        const r = rectOf(container)
        const cs = getComputedStyle(container)
        const grid = cs.gridTemplateColumns ?? ''
        const tracks = Number(container.dataset.tracks) || (grid && grid !== 'none' ? grid.split(' ').length : TRACKS)
        const k = container.offsetWidth ? (rotated ? r.height : r.width) / container.offsetWidth : 1
        const padL = (parseFloat(cs.paddingLeft) || 0) * k
        const padR = (parseFloat(cs.paddingRight) || 0) * k
        const padT = (parseFloat(cs.paddingTop) || 0) * k
        const padB = (parseFloat(cs.paddingBottom) || 0) * k
        const gap = (parseFloat(cs.columnGap) || 0) * k
        const width = r.width - padL - padR
        return { left: r.left + padL, top: r.top + padT, width, height: r.height - padT - padB, colw: (width - gap * (tracks - 1)) / tracks, gap, tracks }
}
const unit = (m: Metrics): number => m.colw + m.gap
export const xOf = (m: Metrics, line: number): number => m.left + line * unit(m)
export const wOf = (m: Metrics, span: number): number => span * m.colw + (span - 1) * m.gap
export const lineAt = (m: Metrics, x: number): number => Math.max(0, Math.min(m.tracks, Math.round((x - m.left) / unit(m))))
export const endAt = (m: Metrics, x: number): number => Math.max(0, Math.min(m.tracks, Math.round((x - m.left + m.gap) / unit(m))))
export const colAt = (m: Metrics, x: number): number => Math.max(0, Math.min(m.tracks - 1, Math.floor((x - m.left + m.gap / 2) / unit(m))))
export const startOfRect = (m: Metrics, left: number): number => Math.max(0, Math.min(m.tracks - 1, Math.round((left - m.left) / unit(m))))
export const spanOfWidth = (m: Metrics, w: number): number => Math.max(1, Math.min(m.tracks, Math.round((w + m.gap) / unit(m))))
export const eidOf = (n: HTMLElement | undefined) => n?.getAttribute('data-eid') ?? undefined
export const kidsOf = (root: HTMLElement, box: HTMLElement): HTMLElement[] => {
        const nodes = Array.from(root.querySelectorAll('[data-eid]')) as HTMLElement[]
        return nodes.filter((n) => n !== box && !box.contains(n) && !n.contains(box) && n.closest('[data-container]') === root)
}
export const nextSection = (sec: HTMLElement): string | undefined => {
        let n = sec.nextElementSibling as HTMLElement | null
        while (n && !n.matches('[data-sec]')) n = n.nextElementSibling as HTMLElement | null
        return n?.getAttribute('data-sec') ?? undefined
}
export const edgeLine = (r: Box, side: 'top' | 'bottom'): Seg => ({ left: r.left + 4, top: (side === 'top' ? r.top : r.bottom) - 3, width: r.width - 8, height: 6 })
export const slotOf = (kids: HTMLElement[], y: number): number => {
        for (let i = 0; i < kids.length; i++) {
                const r = rectOf(kids[i])
                if (y < r.top + r.height / 2) return i
        }
        return kids.length
}
export const listSpot = (root: HTMLElement, box: HTMLElement, y: number): Probe => {
        const gkey = root.getAttribute('data-container')!
        const kids = kidsOf(root, box)
        const index = slotOf(kids, y)
        const rr = rectOf(root)
        const prev = kids[index - 1] ? rectOf(kids[index - 1]) : undefined
        const next = kids[index] ? rectOf(kids[index]) : undefined
        const ly = prev && next ? (prev.bottom + next.top) / 2 : prev ? prev.bottom + 3 : next ? next.top - 3 : rr.top + rr.height / 2
        const line = kids.length ? { left: rr.left + 8, top: ly - 3, width: rr.width - 16, height: 6 } : undefined
        const marks: Mark[] = kids.length === 0 || (index > 0 && index < kids.length) ? [[root, 'in']] : []
        return { spot: { kind: 'into', container: gkey, before: eidOf(kids[index]) }, marks, line }
}
let root: HTMLDivElement | null = null
let cols: HTMLDivElement | null = null
let hint: HTMLDivElement | null = null
let bar: HTMLDivElement | null = null
const ensure = () => {
        if (root) return
        root = document.createElement('div')
        root.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60'
        cols = document.createElement('div')
        hint = document.createElement('div')
        bar = document.createElement('div')
        root.appendChild(cols)
        root.appendChild(hint)
        root.appendChild(bar)
        document.body.appendChild(root)
}
const put = (layer: HTMLDivElement, seg: Seg, css: string) => {
        const s = toScreen(seg)
        const d = document.createElement('div')
        d.style.cssText = `position:absolute;left:${s.left}px;top:${s.top}px;width:${s.width}px;height:${s.height}px;` + css
        layer.appendChild(d)
}
export const showGuide = (m: Metrics) => {
        ensure()
        cols!.innerHTML = ''
        for (let i = 0; i < m.tracks; i++) put(cols!, { left: xOf(m, i), top: m.top, width: m.colw, height: m.height }, 'background:rgba(66,133,244,0.07);border-left:1px dashed rgba(66,133,244,0.4);border-right:1px dashed rgba(66,133,244,0.4)')
}
export const showHint = (m: Metrics, list: Hint[], snapX?: number) => {
        ensure()
        hint!.innerHTML = ''
        list.forEach((h) => {
                const tone = h.push ? '249,171,0' : '66,133,244'
                put(hint!, { left: xOf(m, h.start), top: h.top ?? m.top, width: wOf(m, h.span), height: h.height ?? m.height }, `background:rgba(${tone},0.18);border:2px solid rgb(${tone});border-radius:2px`)
        })
        if (snapX === undefined) return
        put(hint!, { left: snapX - 1.5, top: m.top - 10, width: 3, height: m.height + 20 }, 'background:#4185f4;box-shadow:0 0 6px rgba(66,133,244,0.8);border-radius:2px')
}
export const showLine = (seg: Seg | null) => {
        ensure()
        bar!.innerHTML = ''
        if (!seg) return
        put(bar!, seg, 'background:#4185f4;border-radius:3px;box-shadow:0 0 6px rgba(66,133,244,0.7)')
}
export const hideGuide = () => {
        if (!root) return
        root.remove()
        root = null
        cols = null
        hint = null
        bar = null
}
