import { dragEvent, pinchEvent } from '@ai-ax/share'
import type { Stage } from '../paper/stage/types'
import type { Zoom } from './types'

const OPTIONS = { passive: false }

export const createZoom = (): Zoom => {
        let paper: Stage | null = null
        let win: HTMLElement | null = null
        let scale = 1

        const mark = (next: number) => {
                scale = pinch.offset = next
                if (scale > 1) document.documentElement.dataset.zoom = 'in'
                else delete document.documentElement.dataset.zoom
        }

        const reset = () => {
                if (paper && scale > 1) mark(paper.zoom(1, 0, 0))
        }

        const lift = (_: unknown, pointerId: number) => dispatchEvent(new PointerEvent('pointercancel', { pointerId }))

        const onPinch = () => {
                if (pinch.isPinchStart) pinch.points.forEach(lift)
                if (pinch.isPinchStart) pinch.event.stopPropagation()
                if (paper && pinch.active) mark(paper.zoom(pinch.offset, pinch.value[0], pinch.value[1]))
        }

        const onDrag = () => {
                const isPan = drag.isDragging && !pinch.active
                if (isPan) paper?.pan(drag.delta[0], drag.delta[1])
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

        const pinch = pinchEvent(onPinch)
        const drag = dragEvent(onDrag, () => scale > 1)

        const mount = () => {
                const isReady = !!paper && paper.isLive && !!win
                if (!isReady) return
                pinch.mount(win)
                drag.mount(win)
                win!.addEventListener('wheel', onWheel, OPTIONS)
                addEventListener('keydown', onKey)
        }

        const unmount = () => {
                pinch.clean()
                drag.clean()
                win?.removeEventListener('wheel', onWheel)
                removeEventListener('keydown', onKey)
        }

        const open = (next: Stage) => {
                unmount()
                paper = next
                mount()
        }

        const shut = () => {
                unmount()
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
