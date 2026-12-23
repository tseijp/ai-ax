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
        const _reset = () => [self.value, self._value, self.delta, self.movement].forEach((out) => vec2(0, 0, out))
        const _isOther = (e: any) => self.active && self.pointerId !== null && e.pointerId !== self.pointerId
        const _each = (target: any, name: 'addEventListener' | 'removeEventListener') => {
                const [start, move, end, up] = _EVENTS[self.device]
                target[name](start, self.dragStart)
                target[name](move, self.dragging, { passive: false })
                target[name](end, self.dragEnd)
                target[name](up, self.dragEnd)
        }
        const self: any = {
                _active: false,
                active: false,
                pointerId: null,
                device: _DEVICE,
                _value: vec2(),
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
                drag() {
                        const wasActive = self._active
                        self.isDragStart = self.active && !wasActive
                        self.isDragging = self.active && wasActive
                        self.isDragEnd = !self.active && wasActive
                        onDrag?.()
                        self._active = self.active
                },
                dragStart(e: any) {
                        const isGrabbed = _grabbing && _grabbing !== self
                        if (self.active || isGrabbed || !canStart(e)) return
                        e.stopPropagation()
                        _grabbing = self
                        self.pointerId = e.pointerId ?? null
                        self.event = e
                        self._active = false
                        self.active = true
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
                        vec2(self.value[0], self.value[1], self._value)
                        _aim(e, self.value)
                        if (self.active) {
                                vec2(self.value[0] - self._value[0], self.value[1] - self._value[1], self.delta)
                                _add(self.offset, self.delta)
                                _add(self.movement, self.delta)
                        }
                        self.drag()
                },
                dragEnd(e: any) {
                        if (_isOther(e)) return
                        if (_grabbing === self) _grabbing = null
                        self.event = e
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
