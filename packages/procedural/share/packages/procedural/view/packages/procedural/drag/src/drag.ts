import type { Vec2 } from './types.ts'

const _Vec = typeof Float32Array !== 'undefined' ? Float32Array : Array

const _isBrowser = typeof window !== 'undefined' && !!window.document && !!window.document.createElement

const _EVENTS: Record<string, string[]> = {
        touch: ['touchstart', 'touchmove', 'touchend', 'touchcancel'],
        pointer: ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'],
        mouse: ['mousedown', 'mousemove', 'mouseup', 'mousecancel'],
}

const _DEVICE = ['pointer', 'touch'].find((name) => _isBrowser && `on${_EVENTS[name][0]}` in window) ?? 'mouse'

let _grabbing: any = null

const _aim = (e: any, out: Vec2) => {
        const { clientX, clientY } = e.changedTouches?.[0] ?? e
        return vec2(clientX, clientY, out)
}

const _add = (out: Vec2, by: Vec2) => vec2(out[0] + by[0], out[1] + by[1], out)

export const vec2 = (x = 0, y = 0, out: any = new _Vec(2)): Vec2 => {
        out[0] = x
        out[1] = y
        return out
}

export const dragEvent = <El extends Element = Element>(onDrag?: () => void, canStart: (event: Event) => boolean = () => true) => {
        const _last = vec2()
        let _wasActive = false
        const _reset = () => [self.value, _last, self.delta, self.movement].forEach((out) => vec2(0, 0, out))
        const _isOther = (e: any) => self.active && self.pointerId !== null && e.pointerId !== self.pointerId
        const _each = (target: any, name: 'addEventListener' | 'removeEventListener') => {
                const [_start, _move, _end, _up] = _EVENTS[self.device]
                target[name](_start, self.dragStart)
                target[name](_move, self.dragging, { passive: false })
                target[name](_end, self.dragEnd)
                target[name](_up, self.dragEnd)
        }
        const self: any = {
                active: false,
                pointerId: null,
                device: _DEVICE,
                value: vec2(),
                delta: vec2(),
                offset: vec2(),
                movement: vec2(),
                target: null,
                event: null,
                memo: {},
                isDragStart: false,
                isDragging: false,
                isDragEnd: false,
                isLost: false,
                drag() {
                        self.isDragStart = self.active && !_wasActive
                        self.isDragging = self.active && _wasActive
                        self.isDragEnd = !self.active && _wasActive
                        onDrag?.()
                        _wasActive = self.active
                },
                dragStart(e: any) {
                        const _isGrabbed = _grabbing && _grabbing !== self
                        if (self.active || _isGrabbed || !canStart(e)) return
                        e.stopPropagation()
                        _grabbing = self
                        self.pointerId = e.pointerId ?? null
                        self.event = e
                        _wasActive = false
                        self.active = true
                        self.isLost = false
                        _reset()
                        _aim(e, self.value)
                        if (self.target.setPointerCapture && 'pointerId' in e) self.target.setPointerCapture(e.pointerId)
                        self.drag()
                },
                dragging(e: any) {
                        self.event = e
                        if (_isOther(e)) return
                        if (self.active && e.cancelable) e.preventDefault()
                        if (self.active) e.stopPropagation()
                        vec2(self.value[0], self.value[1], _last)
                        _aim(e, self.value)
                        if (self.active) {
                                vec2(self.value[0] - _last[0], self.value[1] - _last[1], self.delta)
                                _add(self.offset, self.delta)
                                _add(self.movement, self.delta)
                        }
                        self.drag()
                },
                dragEnd(e: any) {
                        if (_isOther(e)) return
                        if (_grabbing === self) _grabbing = null
                        self.event = e
                        self.isLost = /cancel$/.test(e.type)
                        self.active = false
                        _reset()
                        self.pointerId = null
                        if (self.target.releasePointerCapture && 'pointerId' in e) self.target.releasePointerCapture(e.pointerId)
                        self.drag()
                },
                mount(target: El) {
                        self.target = target
                        _each(target, 'addEventListener')
                },
                clean() {
                        if (!self.target) return
                        _each(self.target, 'removeEventListener')
                        if (_grabbing === self) _grabbing = null
                },
                ref: (el: El | null) => (el ? self.mount(el) : self.clean()),
        }
        return self
}
