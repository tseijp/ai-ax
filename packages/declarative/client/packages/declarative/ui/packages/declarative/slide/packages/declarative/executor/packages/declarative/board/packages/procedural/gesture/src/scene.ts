import { TRACKS } from '@ai-ax/share'
import { ptOf, rectOf, scaleOf, spanOfWidth, startOfRect } from './lens.ts'
import type { Kid, Metrics, Nest, Range, Reach, Scene } from './types.ts'

const _SEEN = 24

const _keyOf = (node: Element | null) => node?.getAttribute('data-container') ?? ''

const _isInner = (node: Element | null) => _keyOf(node).includes(':')

const _cells = (root: HTMLElement) => (Array.from(root.querySelectorAll('[data-eid]')) as HTMLElement[]).filter((node) => node.closest('[data-container]') === root)

const _nest = (root: HTMLElement, box: HTMLElement): Nest => ({ key: _keyOf(root), rect: rectOf(root), kids: _cells(root).filter((node) => node !== box && !box.contains(node)).map((node) => _kid(node, box)) })

const _kid = (node: HTMLElement, box: HTMLElement): Kid => {
        const inner = node.querySelector('[data-container]') as HTMLElement | null
        return { id: node.getAttribute('data-eid')!, rect: rectOf(node), isHolder: node.contains(box), inner: inner ? _nest(inner, box) : null }
}

const _next = (sec: Element): string => {
        const found = sec.nextElementSibling
        if (!found) return ''
        return found.matches('[data-sec]') ? found.getAttribute('data-sec')! : _next(found)
}

const _rootOf = (node: HTMLElement | null): HTMLElement | null => (node && _isInner(node) ? _rootOf(node.parentElement?.closest('[data-container]') as HTMLElement | null) : node)

export const metricsOf = (root: HTMLElement): Metrics => {
        const rect = rectOf(root)
        const style = getComputedStyle(root)
        const scale = scaleOf(root)
        const tracks = Number(root.dataset.tracks) || TRACKS
        const [padL, padR, padT, padB, gap] = [style.paddingLeft, style.paddingRight, style.paddingTop, style.paddingBottom, style.columnGap].map((value) => (parseFloat(value) || 0) * scale)
        const width = rect.width - padL - padR
        return { left: rect.left + padL, top: rect.top + padT, width, height: rect.height - padT - padB, colw: (width - gap * (tracks - 1)) / tracks, gap, tracks }
}

export const roomOf = (): [wide: number, gap: number] => {
        const root = document.querySelector('[data-part="slide-page"][data-live="true"] [data-container]') as HTMLElement | null
        const { width, gap } = root ? metricsOf(root) : { width: 0, gap: 0 }
        return root ? [width / scaleOf(root), gap / scaleOf(root)] : [0, 0]
}

export const sceneOf = (sx: number, sy: number, box: HTMLElement, [dx, dy]: [x: number, y: number]): Scene => {
        const zone = document.querySelector('[data-zoom]')
        const stack = (document.elementsFromPoint(sx, sy) as HTMLElement[]).filter((node) => node !== box && !box.contains(node) && (!zone || zone.contains(node)))
        const container = stack.find((node) => node.matches('[data-container]')) ?? null
        const over = stack.find((node) => node.matches('[data-sec]')) ?? null
        const inner = _isInner(container) ? container : null
        const root = inner ? _rootOf(inner) : (container ?? (over?.querySelector('[data-container]') as HTMLElement | null) ?? null)
        const sec = (root?.closest('[data-sec]') as HTMLElement | null) ?? over
        const [x, y] = ptOf(sx, sy)
        const [own, seat] = [_keyOf(box.closest('[data-container]')), rectOf(box)]
        return { x, y, box: seat, home: { ...seat, left: seat.left - dx, top: seat.top - dy }, own, isGroup: !!box.querySelector('[data-container]'), sec: sec ? { id: sec.getAttribute('data-sec')!, rect: rectOf(sec), next: _next(sec) } : null, root: root ? { ..._nest(root, box), metrics: metricsOf(root) } : null, inner: inner ? _nest(inner, box) : null }
}

const _frameOf = (node: HTMLElement | null): HTMLElement => (!node || ['auto', 'scroll'].includes(getComputedStyle(node).overflowY) ? (node ?? document.documentElement) : _frameOf(node.parentElement))

export const reveal = (node: HTMLElement) => {
        const [rect, frame] = [node, _frameOf(node.parentElement)].map((found) => found.getBoundingClientRect())
        const seen = Math.min(rect.bottom, frame.bottom, innerHeight) - Math.max(rect.top, frame.top, 0)
        if (seen < Math.min(rect.height, _SEEN)) node.scrollIntoView({ block: 'center' })
}

const _ranges = (root: HTMLElement, m: Metrics, self: HTMLElement): Range[] =>
        _cells(root)
                .filter((node) => node !== self && !self.contains(node) && !node.contains(self))
                .map((node) => {
                        const rect = rectOf(node)
                        return { id: node.getAttribute('data-eid')!, start: startOfRect(m, rect.left), end: startOfRect(m, rect.left) + spanOfWidth(m, rect.width), rect }
                })

export const reachOf = (node: HTMLElement): Reach | null => {
        const inner = node.closest('[data-container]') as HTMLElement | null
        const root = _rootOf(inner)
        const m = root ? metricsOf(root) : null
        const rect = rectOf(node)
        const cell = _isInner(inner) ? (inner!.closest('[data-eid]') as HTMLElement) : null
        if (!root || !m || m.tracks < TRACKS) return null
        const start = startOfRect(m, rect.left)
        const held = cell ? rectOf(cell) : null
        const group = cell && held ? { id: cell.getAttribute('data-eid')!, start: startOfRect(m, held.left), end: startOfRect(m, held.left) + spanOfWidth(m, held.width), rect: held } : null
        return { metrics: m, start, end: start + spanOfWidth(m, rect.width), rect, group, items: cell ? _ranges(inner!, m, node).map((range) => ({ id: range.id, span: range.end - range.start })) : [], ranges: _ranges(root, m, cell ?? node) }
}
