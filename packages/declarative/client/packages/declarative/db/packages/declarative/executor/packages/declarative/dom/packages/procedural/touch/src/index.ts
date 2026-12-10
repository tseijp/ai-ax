import { SQUARE } from '@ai-ax/client-db-share'

export const stepOf = (from: number[], x: number, y: number): [next: number[], event: { type: string; dx?: number; dy?: number } | null] => {
        const [dx, dy] = [from[0] - x, from[1] - y]
        const isWide = Math.abs(dx) > Math.abs(dy)
        const steps = Math.trunc((isWide ? dx : dy) / SQUARE)
        if (steps === 0) return [from, null]
        return [[isWide ? from[0] - steps * SQUARE : x, isWide ? y : from[1] - steps * SQUARE, 1], isWide ? { type: 'slide', dx: steps } : { type: 'scroll', dy: steps }]
}

export const rectOf = (el: Element): number[] => {
        const rect = el.getBoundingClientRect()
        return [rect.left, rect.top, rect.right, rect.bottom]
}
