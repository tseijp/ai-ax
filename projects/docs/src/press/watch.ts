import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Watch, WatchEvents } from './types'

export const createWatch = ({ onScroll, onFit, onFocus }: WatchEvents): Watch => {
        const els = new Set<HTMLElement>()
        let win: HTMLElement | null = null
        let trigger: ScrollTrigger | null = null
        let observer: ResizeObserver | null = null

        const scroll = (self: ScrollTrigger) => onScroll(self.scroll())

        const focus = (event: FocusEvent) => onFocus(event.target as Node)

        const host = (el: HTMLElement | null) => {
                trigger?.kill()
                observer?.disconnect()
                win?.removeEventListener('focusin', focus)
                trigger = observer = null
                win = el
                if (!el) return
                gsap.registerPlugin(ScrollTrigger)
                trigger = ScrollTrigger.create({ scroller: el, start: 0, end: 'max', onUpdate: scroll })
                observer = new ResizeObserver(onFit)
                observer.observe(el)
                els.forEach((item) => observer!.observe(item))
                el.addEventListener('focusin', focus)
        }

        const add = (el: HTMLElement) => {
                els.add(el)
                observer?.observe(el)
        }

        const drop = (el: HTMLElement) => {
                els.delete(el)
                observer?.unobserve(el)
        }

        const refresh = () => trigger?.refresh()

        return { host, add, drop, refresh }
}
