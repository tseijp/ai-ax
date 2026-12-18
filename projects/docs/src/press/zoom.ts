import gsap from 'gsap'
import { dragEvent, pinchEvent } from '../event'
import { GLIDE, STILL } from './const'
import { createGuard } from './guard'
import type { Stage } from '../paper/stage/types'
import type { Zoom } from './types'

const OPTIONS = { passive: false }

export const createZoom = (root: HTMLElement): Zoom => {
        const speed = { x: 0, y: 0, stamp: 0 }
        let paper: Stage | null = null
        let win: HTMLElement | null = null
        let scale = 1

        const mark = (next: number) => {
                const wasIn = scale > 1
                scale = pinch.offset = next
                if (scale > 1 === wasIn) return
                if (scale > 1) document.documentElement.dataset.zoom = 'in'
                else delete document.documentElement.dataset.zoom
        }

        const reset = () => {
                gsap.killTweensOf(speed)
                if (paper && scale > 1) mark(paper.zoom(1, 0, 0))
        }

        const lift = (_: unknown, pointerId: number) => dispatchEvent(new PointerEvent('pointercancel', { pointerId }))

        const onPinch = () => {
                if (pinch.isPinchStart) pinch.points.forEach(lift)
                if (pinch.isPinchStart) pinch.event.stopPropagation()
                if (pinch.isPinchStart) gsap.killTweensOf(speed)
                if (!paper || !pinch.active) return
                paper.pan(pinch.travel[0], pinch.travel[1])
                mark(paper.zoom(pinch.offset, pinch.value[0], pinch.value[1]))
        }

        const coast = () => paper?.pan(speed.x * gsap.ticker.deltaRatio(), speed.y * gsap.ticker.deltaRatio())

        const glide = (stamp: number) => {
                const isStill = stamp - speed.stamp > STILL
                if (!isStill) gsap.to(speed, { x: 0, y: 0, duration: GLIDE, ease: 'power2.out', onUpdate: coast })
        }

        const onDrag = () => {
                const isPan = drag.isDragging && !pinch.active
                if (drag.isDragStart) gsap.killTweensOf(speed)
                if (isPan) paper?.pan(drag.delta[0], drag.delta[1])
                if (isPan) Object.assign(speed, { x: drag.delta[0], y: drag.delta[1], stamp: drag.event.timeStamp })
                if (drag.isDragEnd && !pinch.active) glide(drag.event.timeStamp)
        }

        const onWheel = (event: WheelEvent) => {
                const isPan = scale > 1 && !event.ctrlKey
                if (!isPan) return
                event.preventDefault()
                paper?.pan(-event.deltaX, -event.deltaY)
        }

        const onKey = (event: KeyboardEvent) => {
                if (event.key === 'Escape') reset()
        }

        const guard = createGuard(reset)
        const pinch = pinchEvent(onPinch, () => !guard.isNear())
        const drag = dragEvent(onDrag, () => scale > 1)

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

        return { open, shut, host, reset }
}
