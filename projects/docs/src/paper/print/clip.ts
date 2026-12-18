import { gap, swath, sweep } from './head'

export const clip = (el: HTMLElement, progress: number) => {
        if (progress >= 1) return el.style.removeProperty('clip-path')
        const width = el.offsetWidth
        const { row, reach, isBack } = sweep(progress, width, el.offsetHeight)
        const x = isBack ? width - reach : reach - 3 * gap
        const top = row * swath
        const end = top + swath
        const back = `${width}px ${end}px, ${x}px ${end}px, ${x}px ${top}px, 0 ${top}px`
        const forth = `${width}px ${top}px, ${x}px ${top}px, ${x}px ${end}px, 0 ${end}px`
        el.style.clipPath = `polygon(0 0, ${width}px 0, ${isBack ? back : forth})`
}
