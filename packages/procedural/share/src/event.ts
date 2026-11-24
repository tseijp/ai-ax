export type Vec2 = [x: number, y: number]

let _grabbing: any = null

const _DRAG = { start: 'pointerdown', move: 'pointermove', end: 'pointerup', up: 'pointercancel' }

const _DROP = { start: 'dragenter', move: 'dragover', leave: 'dragleave', end: 'drop' }

const _listen = (target: Element, names: string[], handlers: any[], isOn: boolean) => names.forEach((name, at) => (isOn ? target.addEventListener(name, handlers[at], { passive: false }) : target.removeEventListener(name, handlers[at])))

export const dragEvent = <El extends Element = Element>(onDrag?: () => void, canStart: (event: Event) => boolean = () => true) => {
        const fire = () => {
                const wasActive = self._active
                self.isDragStart = self.active && !wasActive
                self.isDragging = self.active && wasActive
                self.isDragEnd = !self.active && wasActive
                onDrag?.()
                self._active = self.active
        }
        const start = (e: any) => {
                if (self.active || (_grabbing && _grabbing !== self) || !canStart(e)) return
                e.stopPropagation()
                _grabbing = self
                Object.assign(self, { pointerId: e.pointerId ?? null, event: e, _active: false, active: true, value: [e.clientX, e.clientY], delta: [0, 0], movement: [0, 0] })
                self.target.setPointerCapture?.(e.pointerId)
                fire()
        }
        const move = (e: any) => {
                if (!self.active || (self.pointerId !== null && e.pointerId !== self.pointerId)) return
                if (e.cancelable) e.preventDefault()
                e.stopPropagation()
                self.delta = [e.clientX - self.value[0], e.clientY - self.value[1]]
                self.movement = [self.movement[0] + self.delta[0], self.movement[1] + self.delta[1]]
                Object.assign(self, { event: e, value: [e.clientX, e.clientY] })
                fire()
        }
        const end = (e: any) => {
                if (!self.active || (self.pointerId !== null && e.pointerId !== self.pointerId)) return
                if (_grabbing === self) _grabbing = null
                Object.assign(self, { event: e, active: false, pointerId: null })
                self.target.releasePointerCapture?.(e.pointerId)
                fire()
        }
        const ref = (el: El | null) => {
                if (self.target) _listen(self.target, Object.values(_DRAG), [start, move, end, end], false)
                if (_grabbing === self && !el) _grabbing = null
                self.target = el
                if (el) _listen(el, Object.values(_DRAG), [start, move, end, end], true)
        }
        const self: any = { _active: false, active: false, pointerId: null, value: [0, 0], delta: [0, 0], movement: [0, 0], target: null, event: null, memo: {}, isDragStart: false, isDragging: false, isDragEnd: false, ref }
        return self
}

export const dropEvent = <El extends Element = Element>(onDrop?: () => void, canStart: (event: DragEvent) => boolean = () => true) => {
        const fire = (e: DragEvent, isActive: boolean) => {
                const wasActive = self.active
                Object.assign(self, { event: e, active: isActive, value: [e.clientX, e.clientY], isDropStart: isActive && !wasActive, isDropping: isActive && wasActive, isDropEnd: !isActive && wasActive })
                onDrop?.()
        }
        const start = (e: DragEvent) => {
                self.depth++
                if (self.active || !canStart(e)) return
                e.preventDefault()
                fire(e, true)
        }
        const move = (e: DragEvent) => {
                if (!self.active) return
                e.preventDefault()
                fire(e, true)
        }
        const leave = (e: DragEvent) => {
                self.depth = Math.max(0, self.depth - 1)
                if (self.depth === 0 && self.active) fire(e, false)
        }
        const end = (e: DragEvent) => {
                self.depth = 0
                if (!self.active) return
                e.preventDefault()
                fire(e, false)
        }
        const ref = (el: El | null) => {
                if (self.target) _listen(self.target, Object.values(_DROP), [start, move, leave, end], false)
                Object.assign(self, { target: el, depth: 0, active: false })
                if (el) _listen(el, Object.values(_DROP), [start, move, leave, end], true)
        }
        const self: any = { active: false, depth: 0, value: [0, 0], target: null, event: null, memo: {}, isDropStart: false, isDropping: false, isDropEnd: false, ref }
        return self
}
