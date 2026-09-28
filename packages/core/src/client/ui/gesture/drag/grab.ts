import { dragEvent } from '../utils/drag'
import type { Ghost } from './ghost'
import type { Over } from '../over/over'
const DROPPING = ['select-none', 'cursor-grabbing']
const _swallow = (e: Event) => {
        e.preventDefault()
        e.stopPropagation()
}
export const createGrab = (id: string, zone: string, ghost: Ghost, over: Over, done: (drop: string) => void) => {
        const _grow = () => {
                _gesture.memo.moved = true
                navigator.vibrate?.(15)
                document.body.classList.add(...DROPPING)
                ghost.start(_gesture.target, _gesture.value[0], _gesture.value[1])
                over.begin(zone, (el, drop) => _gesture.target.contains(el) || drop === id || drop.startsWith(`${id}/`))
        }
        const _begin = () => {
                clearTimeout(_gesture.memo.timer)
                _gesture.memo.moved = false
                _gesture.memo.touch = _gesture.event?.pointerType === 'touch'
                if (!_gesture.memo.touch) return
                _gesture.memo.timer = setTimeout(() => {
                        if (_gesture.active) _grow()
                }, 300)
        }
        const _during = () => {
                const far = Math.hypot(_gesture.movement[0], _gesture.movement[1]) > 8
                if (_gesture.memo.touch && !_gesture.memo.moved) {
                        if (far) clearTimeout(_gesture.memo.timer)
                        return
                }
                if (!_gesture.memo.moved && !far) return
                if (!_gesture.memo.moved) _grow()
                ghost.move(_gesture.value[0], _gesture.value[1])
                over.move(_gesture.value[0], _gesture.value[1])
        }
        const _finish = () => {
                const drop = _gesture.memo.moved ? over.read() : null
                over.end()
                ghost.end()
                document.body.classList.remove(...DROPPING)
                if (_gesture.memo.moved) {
                        window.addEventListener('click', _swallow, { capture: true, once: true })
                        setTimeout(() => window.removeEventListener('click', _swallow, { capture: true }), 0)
                }
                if (drop !== null) done(drop)
        }
        const _guard = (e: Event) => {
                if (!_gesture.active) return
                if (e.type === 'contextmenu' && _gesture.memo.touch) return _swallow(e)
                if (_gesture.memo.moved) e.preventDefault()
        }
        const _gesture: any = dragEvent(
                () => {
                        if (_gesture.isDragStart) _begin()
                        if (_gesture.isDragging) _during()
                        if (_gesture.isDragEnd) _finish()
                },
                (e: any) => e.button === 0 && !e.target?.closest?.('button, a, input, label'),
        )
        return (el: Element | null) => {
                if (!el) {
                        clearTimeout(_gesture.memo.timer)
                        return void _gesture.clean()
                }
                _gesture.mount(el)
                el.addEventListener('contextmenu', _guard)
                el.addEventListener('touchmove', _guard, { passive: false })
        }
}
export type Grab = ReturnType<typeof createGrab>
