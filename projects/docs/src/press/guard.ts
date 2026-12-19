import type { Guard } from './types'

const NEAR = 1.01

const OPTIONS = { passive: false }

const NAMES = ['touchstart', 'touchmove', 'gesturestart', 'gesturechange', 'wheel']

const isPinch = (event: any) => {
        if (event.type === 'wheel') return event.ctrlKey
        return !event.touches || event.touches.length === 2
}

export const createGuard = (onNear: () => void): Guard => {
        const view = window.visualViewport
        let root: HTMLElement | null = null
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

        const stop = (event: Event) => {
                if (isPinch(event) && event.cancelable && !isNear()) event.preventDefault()
        }

        const mount = (el: HTMLElement) => {
                root = el
                NAMES.forEach((name) => el.addEventListener(name, stop, OPTIONS))
                view?.addEventListener('resize', sync)
                sync()
        }

        const clean = () => {
                NAMES.forEach((name) => root?.removeEventListener(name, stop))
                view?.removeEventListener('resize', sync)
                delete document.documentElement.dataset.pinch
                root = null
                isOn = false
        }

        return { isNear, mount, clean }
}
