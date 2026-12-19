import gsap from 'gsap'
import { dragEvent, pinchEvent } from '../event'
import { GLIDE, KEYS, STILL, TAP } from './const'
import { createGuard } from './guard'
import type { Stage } from '../paper/stage/types'
import type { Zoom } from './types'

const OPTIONS = { passive: false }

export const createZoom = (root: HTMLElement, onView: () => void): Zoom => {
        const speed = { x: 0, y: 0, stamp: 0 }
        let paper: Stage | null = null
        let win: HTMLElement | null = null
        let scale = 1
        let trip = 0

        const mark = (next: number) => {
                const wasIn = scale > 1
                scale = pinch.offset = next
                if (scale > 1 === wasIn) return
                if (scale > 1) document.documentElement.dataset.zoom = 'in'
                else delete document.documentElement.dataset.zoom
        }

        const reset = () => {
                gsap.killTweensOf(speed)
                if (!paper || scale <= 1) return
                const [x, y] = paper.spot(0, 0).map((at) => (at * scale) / (scale - 1))
                mark(paper.zoom(1, x, y))
        }

        const lift = (_: unknown, pointerId: number) => dispatchEvent(new PointerEvent('pointercancel', { pointerId }))

        const pan = (dx: number, dy: number) => {
                paper?.pan(dx, dy)
                onView()
        }

        const tap = ({ clientX, clientY }: PointerEvent) => {
                const [x, y] = paper!.spot(clientX, clientY)
                const isHit = (box: DOMRect) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
                const links = [...win!.querySelectorAll<HTMLElement>('a, button')]
                links.find((el) => isHit(el.getBoundingClientRect()))?.click()
        }

        const onPinch = () => {
                if (pinch.isPinchStart) pinch.points.forEach(lift)
                if (pinch.isPinchStart) pinch.event.stopPropagation()
                if (pinch.isPinchStart) gsap.killTweensOf(speed)
                if (!paper || !pinch.active) return
                paper.pan(pinch.travel[0], pinch.travel[1])
                mark(paper.zoom(pinch.offset, pinch.value[0], pinch.value[1]))
                onView()
        }

        const coast = () => pan(speed.x * gsap.ticker.deltaRatio(), speed.y * gsap.ticker.deltaRatio())

        const glide = (stamp: number) => {
                const isStill = stamp - speed.stamp > STILL
                if (!isStill) gsap.to(speed, { x: 0, y: 0, duration: GLIDE, ease: 'power2.out', onUpdate: coast })
        }

        const onDrag = () => {
                const isPan = drag.isDragging && !pinch.active
                const isTap = drag.isDragEnd && trip < TAP && drag.event.type === 'pointerup' && !drag.event.button
                if (drag.isDragStart) gsap.killTweensOf(speed)
                if (drag.isDragStart) trip = 0
                if (isPan) pan(drag.delta[0], drag.delta[1])
                if (isPan) trip += Math.hypot(drag.delta[0], drag.delta[1])
                if (isPan) Object.assign(speed, { x: drag.delta[0], y: drag.delta[1], stamp: drag.event.timeStamp })
                if (drag.isDragEnd && !pinch.active) glide(drag.event.timeStamp)
                if (isTap) tap(drag.event)
        }

        const onWheel = (event: WheelEvent) => {
                const isPan = scale > 1 && !event.ctrlKey
                if (!isPan) return
                event.preventDefault()
                pan(-event.deltaX, -event.deltaY)
        }

        const onKey = (event: KeyboardEvent) => {
                const step = scale > 1 && KEYS[event.key]
                if (event.key === 'Escape') reset()
                if (step) pan(step[0], step[1])
        }

        const isGrab = (event: Event) => scale > 1 && !(event.target as Element).closest('button')

        const guard = createGuard(reset)
        const pinch = pinchEvent(onPinch, () => !guard.isNear())
        const drag = dragEvent(onDrag, isGrab)

        const mount = () => {
                const isReady = !!paper && paper.isLive && !!win
                if (!isReady) return
                guard.mount(root)
                pinch.mount(root)
                drag.mount(root)
                root.addEventListener('wheel', onWheel, OPTIONS)
                addEventListener('keydown', onKey)
        }

        const unmount = () => {
                guard.clean()
                pinch.clean()
                drag.clean()
                root.removeEventListener('wheel', onWheel)
                removeEventListener('keydown', onKey)
        }

        const open = (next: Stage) => {
                unmount()
                paper = next
                mount()
        }

        const shut = () => {
                unmount()
                gsap.killTweensOf(speed)
                paper = null
                mark(1)
        }

        const host = (el: HTMLElement | null) => {
                reset()
                unmount()
                win = el
                mount()
        }

        const readView = () => {
                const isIn = !!paper && !!win && scale > 1
                if (!isIn) return null
                return [0, root.clientHeight].map((y) => win!.scrollTop + paper!.spot(0, y)[1])
        }

        return { open, shut, host, reset, readView }
}
