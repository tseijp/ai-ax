export const watchWidth = (el: HTMLElement | null, apply: (w: number) => void): (() => void) => {
        if (!el) return () => {}
        apply(el.clientWidth)
        const ro = new ResizeObserver(() => apply(el.clientWidth))
        ro.observe(el)
        return () => ro.disconnect()
}
export const watchMedia = (query: string, apply: (on: boolean) => void): (() => void) => {
        const mq = window.matchMedia(query)
        const fit = () => apply(mq.matches)
        fit()
        mq.addEventListener('change', fit)
        return () => mq.removeEventListener('change', fit)
}
export const clampRight = (el: HTMLElement | null): (() => void) => {
        if (!el) return () => {}
        const fit = () => {
                el.style.left = ''
                el.style.right = ''
                const over = el.getBoundingClientRect().right - (window.innerWidth - 8)
                if (over <= 0) return
                el.style.left = `${el.offsetLeft - over}px`
                el.style.right = 'auto'
        }
        fit()
        window.addEventListener('resize', fit)
        return () => window.removeEventListener('resize', fit)
}
export const watchTrim = (el: HTMLElement | null, max: number, apply: (n: number) => void): (() => void) => {
        if (!el) return () => {}
        let cur = 0
        const fit = () => {
                const btns = el.querySelectorAll(':scope > button')
                const last = btns[btns.length - 1] as HTMLElement | undefined
                if (!last) return
                const gap = parseFloat(getComputedStyle(el).columnGap) || 0
                const pad = parseFloat(getComputedStyle(el).paddingRight) || 0
                const slot = last.offsetWidth + gap
                const full = last.offsetLeft + last.offsetWidth + pad + cur * slot
                cur = Math.max(0, Math.min(max, Math.ceil((full - (window.innerWidth - 16)) / slot)))
                apply(cur)
        }
        fit()
        window.addEventListener('resize', fit)
        return () => window.removeEventListener('resize', fit)
}
export const watchCapacity = (head: HTMLElement | null, brand: HTMLElement | null, acts: HTMLElement | null, count: () => number, apply: (cap: number) => void): (() => void) => {
        if (!head || !brand || !acts) return () => {}
        const update = () => {
                const btn = acts.querySelector('button') as HTMLElement | null
                if (!btn) return
                const gap = parseFloat(getComputedStyle(acts).columnGap) || 0
                const slot = btn.offsetWidth + gap
                const fixed = acts.offsetWidth - count() * slot
                apply(Math.max(0, Math.floor((head.clientWidth - brand.offsetWidth - fixed) / slot)))
        }
        update()
        const ro = new ResizeObserver(update)
        ro.observe(head)
        ro.observe(brand)
        return () => ro.disconnect()
}
