import type { Watch, WatchEvents } from './types'

const OPTIONS = { passive: true }

export const createWatch = ({ onScroll, onFit, onFocus }: WatchEvents): Watch => {
        const els = new Set<HTMLElement>()
        let win: HTMLElement | null = null
        let observer: ResizeObserver | null = null

        const scroll = () => onScroll(win!.scrollTop)

        const focus = (event: FocusEvent) => onFocus(event.target as Node)

        const host = (el: HTMLElement | null) => {
                observer?.disconnect()
                win?.removeEventListener('scroll', scroll)
                win?.removeEventListener('focusin', focus)
                observer = null
                win = el
                if (!el) return
                observer = new ResizeObserver(onFit)
                observer.observe(el)
                els.forEach((item) => observer!.observe(item))
                el.addEventListener('scroll', scroll, OPTIONS)
                el.addEventListener('focusin', focus)
                scroll()
        }

        const add = (el: HTMLElement) => {
                els.add(el)
                observer?.observe(el)
        }

        const drop = (el: HTMLElement) => {
                els.delete(el)
                observer?.unobserve(el)
        }

        return { host, add, drop }
}
