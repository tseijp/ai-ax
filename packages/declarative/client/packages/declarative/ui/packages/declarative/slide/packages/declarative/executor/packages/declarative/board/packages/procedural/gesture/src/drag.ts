import { fire, snap } from '@ai-ax/client-share'
import { AREA, listen } from './keys.ts'
import { ptOf } from './lens.ts'
import { hold, lift } from './lift.ts'
import { reachOf, sceneOf } from './scene.ts'
import type { Given, Reach } from './types.ts'

interface Drag {
        kind: string
        id: string
        page: string
        node: HTMLElement
        from: [x: number, y: number]
        edge: number
        isVertical: boolean
        reach: Reach | null
        tall: number
        isMoved: boolean
}

const _EDGES: Record<string, [edge: number, isVertical: boolean]> = { left: [-1, false], right: [1, false], bottom: [0, true], 'bottom-left': [-1, true], 'bottom-right': [1, true] }

const _SLOP = 8

let _drag: Drag | null = null

let _isMounted = false

const _cellOf = (node: Element | null) => (node?.closest('[data-eid]') as HTMLElement | null) ?? null

const _grabbed = (cell: HTMLElement): HTMLElement => {
        const holder = _cellOf(cell.parentElement)
        return holder && snap().selected === holder.dataset.key ? holder : cell
}

const _secOf = (side: HTMLElement | null): HTMLElement | null => ((Array.from(document.querySelectorAll('[data-side-anchor]')) as HTMLElement[]).find((node) => !!side && node.dataset.sideAnchor === side.dataset.side)?.closest('[data-sec]') as HTMLElement | null) ?? null

const _begun = (e: PointerEvent, kind: string, node: HTMLElement, id: string, more: Partial<Drag> = {}) => {
        e.preventDefault()
        _drag = { kind, id, node, page: (node.closest('[data-page]') as HTMLElement | null)?.dataset.page ?? '', from: [e.clientX, e.clientY], edge: 0, isVertical: false, reach: null, tall: node.offsetHeight, isMoved: false, ...more }
        if (kind !== 'size') hold(node)
        if (kind === 'item') fire(AREA, { type: 'grab', id, page: _drag.page })
}

const _lost = () => {
        if (_drag) fire(AREA, { type: 'cancel' })
        _drag = null
}

const _down = (e: PointerEvent) => {
        if (!e.isPrimary) return
        const target = e.target as HTMLElement
        const handle = target.closest?.('[data-handle]') as HTMLElement | null
        const grip = target.closest?.('[data-grip]')
        const rail = target.closest?.('[data-sgrip]')
        const body = target.closest?.('[data-body]')
        const cell = _cellOf(target)
        const sec = (target.closest?.('[data-sec]') as HTMLElement | null) ?? _secOf(target.closest?.('[data-side]') as HTMLElement | null)
        const [edge, isVertical] = _EDGES[handle?.dataset.handle ?? ''] ?? [0, false]
        const isPlain = !!body && !!cell && e.pointerType === 'mouse' && !cell.dataset.locked && !target.closest('button, a, input, [contenteditable=true], [data-frame]')
        if (handle && cell) return _begun(e, 'size', cell, cell.dataset.key!, { edge, isVertical, reach: edge ? reachOf(cell) : null })
        if (grip && cell) return _begun(e, 'item', _grabbed(cell), _grabbed(cell).dataset.key!)
        if (rail && sec) return _begun(e, 'section', sec, sec.dataset.sec!)
        if (isPlain) _begun(e, 'item', cell!, cell!.dataset.key!)
}

const _move = (e: PointerEvent) => {
        if (!_drag || !e.isPrimary) return
        if (!(e.buttons & 1)) return _lost()
        const { kind, id, node, from, edge, isVertical, reach, tall } = _drag
        const [dx, dy] = [e.clientX - from[0], e.clientY - from[1]]
        _drag.isMoved = _drag.isMoved || Math.abs(dx) + Math.abs(dy) > _SLOP
        if (kind === 'size') return void fire(AREA, { type: 'stretch', id, edge, isVertical, reach, x: ptOf(e.clientX, e.clientY)[0], tall: tall + ptOf(dx, dy)[1], was: tall })
        const shift = lift(dx, dy, e.clientX, e.clientY)
        fire(AREA, { type: 'hover', scene: sceneOf(e.clientX, e.clientY, node, shift), isSection: kind === 'section' })
}

const _up = (e: PointerEvent) => {
        const found = _drag
        if (!found || !e.isPrimary) return
        _drag = null
        if (found.kind === 'size') return void fire(AREA, { type: 'stretched', id: found.id, page: found.page })
        fire(AREA, { type: 'drop', id: found.id, page: found.page, isMoved: found.isMoved, isSection: found.kind === 'section' })
}

const _clear = (e: PointerEvent) => {
        const isIn = (found: string) => !!(e.target as Element | null)?.closest?.(found)
        const isOut = !!snap().active && !isIn('[data-part="slide-section"], [data-part="main-band"], [data-part^="popup"]')
        if (isIn('[data-keep-select]') || !(snap().selected || isOut)) return
        if (document.querySelector('[data-part="slide-page"][data-live="true"]')) fire(AREA, { type: 'select', id: '', isOut })
}

export const mount = (given: Given) => {
        if (_isMounted || typeof document === 'undefined') return
        _isMounted = true
        listen(given)
        document.addEventListener('pointerdown', _clear, true)
        document.addEventListener('pointerdown', _down)
        document.addEventListener('pointermove', _move)
        document.addEventListener('pointerup', _up)
        document.addEventListener('pointercancel', _lost)
}
