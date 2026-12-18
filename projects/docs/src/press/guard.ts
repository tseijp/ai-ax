import type { Guard } from './types'

const NEAR = 1.01

const OPTIONS = { passive: false }

const TOUCHES = ['touchstart', 'touchmove']

const GESTURES = ['gesturestart', 'gesturechange']

const readSpan = ({ touches }: TouchEvent) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY)

export const createGuard = (onNear: () => void): Guard => {
        const view = window.visualViewport
        let root: HTMLElement | null = null
        let span = 0
        let isOn = false

        const isNear = () => !!view && view.scale > NEAR

        const sync = () => {
                const wasOn = isOn
                isOn = isNear()
                if (isOn === wasOn) return
                if (isOn) document.documentElement.dataset.pinch = 'native'
                else delete document.documentElement.dataset.pinch
                if (isOn) onNear()
        }

        const onTouch = (event: TouchEvent) => {
                const isPair = event.touches.length === 2
                if (!isPair) return
                const next = readSpan(event)
                const isSpread = event.type === 'touchmove' && next > span
                span = next
                if (event.cancelable && (isSpread || !isNear())) event.preventDefault()
        }

        const onWheel = (event: WheelEvent) => {
                const isOut = isNear() && event.deltaY > 0
                if (event.ctrlKey && !isOut) event.preventDefault()
        }

        const onGesture = (event: any) => {
                const isOut = isNear() && event.scale < 1
                if (!isOut) event.preventDefault()
        }

        const mount = (el: HTMLElement) => {
                root = el
                TOUCHES.forEach((name) => el.addEventListener(name, onTouch as EventListener, OPTIONS))
                GESTURES.forEach((name) => el.addEventListener(name, onGesture, OPTIONS))
                el.addEventListener('wheel', onWheel, OPTIONS)
                view?.addEventListener('resize', sync)
                sync()
        }

        const clean = () => {
                TOUCHES.forEach((name) => root?.removeEventListener(name, onTouch as EventListener))
                GESTURES.forEach((name) => root?.removeEventListener(name, onGesture))
                root?.removeEventListener('wheel', onWheel)
                view?.removeEventListener('resize', sync)
                delete document.documentElement.dataset.pinch
                root = null
                isOn = false
        }

        return { isNear, mount, clean }
}
