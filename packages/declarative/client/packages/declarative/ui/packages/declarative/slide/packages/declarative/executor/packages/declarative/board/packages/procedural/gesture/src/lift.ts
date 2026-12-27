import { ptOf, rectOf, scaleOf } from './lens.ts'

const _EDGE = 70

const _STEP = 14

let _node: HTMLElement | null = null

let _scroller: HTMLElement | null = null

let _from = 0

const _scrollerOf = (node: HTMLElement): HTMLElement | null => {
        const parent = node.parentElement
        if (!parent) return null
        return /(auto|scroll)/.test(getComputedStyle(parent).overflowY) ? parent : _scrollerOf(parent)
}

export const hold = (node: HTMLElement) => {
        _node = node
        _scroller = _scrollerOf(node)
        _from = _scroller?.scrollTop ?? 0
        if (_scroller) _scroller.style.overflowX = 'hidden'
}

export const lift = (dx: number, dy: number, sx: number, sy: number): [x: number, y: number] => {
        const [mx, my] = ptOf(dx, dy)
        const [, ly] = ptOf(sx, sy)
        const view = _scroller ? rectOf(_scroller) : null
        if (!_node) return [0, 0]
        if (_scroller && view && ly < view.top + _EDGE) _scroller.scrollTop -= _STEP
        if (_scroller && view && ly > view.bottom - _EDGE) _scroller.scrollTop += _STEP
        const down = my + (_scroller ? _scroller.scrollTop - _from : 0)
        _node.style.transform = `translate(${mx / scaleOf(_node)}px, ${down / scaleOf(_node)}px)`
        _node.style.zIndex = '30'
        _node.style.pointerEvents = 'none'
        return [mx, down]
}

export const rest = () => {
        const node = _node
        const scroller = _scroller
        _node = _scroller = null
        if (!node) return
        requestAnimationFrame(() => {
                Object.assign(node.style, { transform: '', zIndex: '', pointerEvents: '' })
                if (scroller) scroller.style.overflowX = ''
        })
}
