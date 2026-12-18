import { GAP, RISE } from './const'

const NEAR = [-2, -1, 0, 1, 2, 3]

export const readLamp = (scroll: number) => {
        const base = Math.floor(scroll / GAP)
        const rays = NEAR.map((k) => scroll - (base + k) * GAP).map((d) => [d, (d * d + RISE * RISE) ** -1.5])
        const back = rays.reduce((sum, [d, w]) => sum + d * w, 0)
        const up = rays.reduce((sum, [, w]) => sum + RISE * w, 0)
        const near = scroll - Math.round(scroll / GAP) * GAP
        return { slope: back / up, near }
}
