import { dragEvent } from '../../../utils/event'
import type { Ghost } from './ghost'
export interface Target {
        begin(zone: string, skip: (el: Element, drop: string) => boolean): void
        move(x: number, y: number): void
        read(): string | null
        end(): void
}
const DROPPING = ['select-none', 'cursor-grabbing']
const swallow = (e: Event) => {
        e.preventDefault()
        e.stopPropagation()
}
export const createGrab = (id: string, zone: string, ghost: Ghost, over: Target, done: (drop: string) => void) => {
        const grow = () => {
                g.memo.moved = true
                navigator.vibrate?.(15)
                document.body.classList.add(...DROPPING)
                ghost.start(g.target, g.value[0], g.value[1])
                over.begin(zone, (el, drop) => g.target.contains(el) || drop === id || drop.startsWith(`${id}/`))
        }
        const begin = () => {
                clearTimeout(g.memo.timer)
                g.memo.moved = false
                g.memo.touch = g.event?.pointerType === 'touch'
                if (!g.memo.touch) return
                g.memo.timer = setTimeout(() => {
                        if (g.active) grow()
                }, 300)
        }
        const during = () => {
                const far = Math.hypot(g.movement[0], g.movement[1]) > 8
                if (g.memo.touch && !g.memo.moved) {
                        if (far) clearTimeout(g.memo.timer)
                        return
                }
                if (!g.memo.moved && !far) return
                if (!g.memo.moved) grow()
                ghost.move(g.value[0], g.value[1])
                over.move(g.value[0], g.value[1])
        }
        const finish = () => {
                const drop = g.memo.moved ? over.read() : null
                over.end()
                ghost.end()
                document.body.classList.remove(...DROPPING)
                if (g.memo.moved) {
                        window.addEventListener('click', swallow, { capture: true, once: true })
                        setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0)
                }
                if (drop !== null) done(drop)
        }
        const guard = (e: Event) => {
                if (!g.active) return
                if (e.type === 'contextmenu' && g.memo.touch) return swallow(e)
                if (g.memo.moved) e.preventDefault()
        }
        const g: any = dragEvent(
                () => {
                        if (g.isDragStart) begin()
                        if (g.isDragging) during()
                        if (g.isDragEnd) finish()
                },
                (e: any) => e.button === 0 && !e.target?.closest?.('button, a, input, label'),
        )
        return (el: Element | null) => {
                if (!el) {
                        clearTimeout(g.memo.timer)
                        return void g.clean()
                }
                g.mount(el)
                el.addEventListener('contextmenu', guard)
                el.addEventListener('touchmove', guard, { passive: false })
        }
}
export type Grab = ReturnType<typeof createGrab>
