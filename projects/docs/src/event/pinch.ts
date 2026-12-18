import { vec2 } from './utils'
import type { Vec2 } from './utils'
const WHEEL_RATE = 0.01
const WHEEL_STEP = 30
const WHEEL_REST = 160
export const EVENT_FOR_PINCH: [name: string, key: string, isPassive: boolean][] = [
        ['wheel', 'wheel', false],
        ['pointerdown', 'pointStart', true],
        ['pointermove', 'pointMove', true],
        ['pointerup', 'pointEnd', true],
        ['pointercancel', 'pointEnd', true],
        ['gesturestart', 'gestureStart', false],
        ['gesturechange', 'gestureMove', false],
        ['gestureend', 'gestureEnd', false],
]
export const getPointSpan = (points: Map<number, Vec2>, out: Vec2): number => {
        const [a, b] = [...points.values()]
        vec2((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, out)
        return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1
}
export const pinchEvent = <El extends Element = Element>(onPinch?: () => void, canStart: (event: Event) => boolean = () => true) => {
        const pinch = () => {
                const wasActive = self._active
                self.isPinchStart = self.active && !wasActive
                self.isPinching = self.active && wasActive
                self.isPinchEnd = !self.active && wasActive
                onPinch?.()
                self._active = self.active
        }
        const pinchStart = (e: Event, device: string) => {
                self.event = e
                self.device = device
                self._active = false
                self.active = true
                self.delta = 1
                self.movement = 1
                vec2(0, 0, self.travel)
                self.pinch(self)
        }
        const pinching = (e: Event, delta: number) => {
                self.event = e
                self.delta = delta
                self.movement *= delta
                self.offset *= delta
                self.pinch(self)
        }
        const pinchEnd = (e: Event) => {
                clearTimeout(self.timer)
                self.event = e
                self.active = false
                self.delta = 1
                self.pinch(self)
        }
        const pointStart = (e: any) => {
                if (e.pointerType !== 'touch') return
                self.points.set(e.pointerId, vec2(e.clientX, e.clientY))
                const isReady = !self.active && self.points.size === 2 && canStart(e)
                if (!isReady) return
                self.span = getPointSpan(self.points, self.value)
                self.pinchStart(e, 'touch')
        }
        const pointMove = (e: any) => {
                const point = self.points.get(e.pointerId)
                if (!point) return
                vec2(e.clientX, e.clientY, point)
                const isTouch = self.active && self.device === 'touch' && self.points.size === 2
                if (!isTouch) return
                const [x, y] = self.value
                const span = getPointSpan(self.points, self.value)
                const delta = span / self.span
                vec2(self.value[0] - x, self.value[1] - y, self.travel)
                self.span = span
                self.pinching(e, delta)
        }
        const pointEnd = (e: any) => {
                if (!self.points.delete(e.pointerId)) return
                const isOver = self.active && self.device === 'touch'
                if (isOver) self.pinchEnd(e)
        }
        const gestureStart = (e: any) => {
                if (!canStart(e)) return
                e.preventDefault()
                if (self.active) return
                self.span = e.scale || 1
                vec2(e.clientX, e.clientY, self.value)
                self.pinchStart(e, 'gesture')
        }
        const gestureMove = (e: any) => {
                const isGesture = self.active && self.device === 'gesture'
                if (!isGesture) return
                const delta = (e.scale || 1) / self.span
                e.preventDefault()
                self.span = e.scale || 1
                vec2(e.clientX, e.clientY, self.value)
                self.pinching(e, delta)
        }
        const gestureEnd = (e: any) => {
                const isOver = self.active && self.device === 'gesture'
                if (isOver) self.pinchEnd(e)
        }
        const wheel = (e: any) => {
                const isWheel = self.active && self.device === 'wheel'
                const isOther = self.active && !isWheel
                if (!e.ctrlKey || isOther) return
                if (!isWheel && !canStart(e)) return
                const step = Math.max(-WHEEL_STEP, Math.min(WHEEL_STEP, e.deltaY))
                e.preventDefault()
                vec2(e.clientX, e.clientY, self.value)
                if (!isWheel) self.pinchStart(e, 'wheel')
                clearTimeout(self.timer)
                self.timer = setTimeout(() => self.pinchEnd(e), WHEEL_REST)
                self.pinching(e, Math.exp(-step * WHEEL_RATE))
        }
        const mount = (target: El) => {
                self.target = target
                EVENT_FOR_PINCH.forEach(([name, key, passive]) => target.addEventListener(name, self[key], { passive }))
        }
        const clean = () => {
                const target = self.target
                if (!target) return
                clearTimeout(self.timer)
                self.points.clear()
                EVENT_FOR_PINCH.forEach(([name, key]) => target.removeEventListener(name, self[key]))
        }
        const ref = (el: El) => {
                if (el) self.mount(el)
                else self.clean(null)
        }
        const self = {
                _active: false,
                active: false,
                device: null,
                timer: 0,
                span: 1,
                points: new Map<number, Vec2>(),
                value: vec2(0, 0),
                travel: vec2(0, 0),
                delta: 1,
                offset: 1,
                movement: 1,
                target: null,
                event: null,
                memo: {},
                isPinchStart: false,
                isPinching: false,
                isPinchEnd: false,
                pinch,
                pinchStart,
                pinching,
                pinchEnd,
                pointStart,
                pointMove,
                pointEnd,
                gestureStart,
                gestureMove,
                gestureEnd,
                wheel,
                mount,
                clean,
                ref,
        } as any
        return self
}
export type PinchState = ReturnType<typeof pinchEvent>
