import { BATCH, COARSE, FLOC, LEAN, LONG, PER, SIZE, TOP } from './const'

const TAU = Math.PI * 2

const stir = (n: number) => {
        let x = n >>> 0
        x ^= x >>> 16
        x = Math.imul(x, 0x7feb352d)
        x ^= x >>> 15
        x = Math.imul(x, 0x846ca68b)
        x ^= x >>> 16
        return (x >>> 0) / 4294967296
}

const pick = (range: number[], t: number) => range[0] + (range[1] - range[0]) * t

export const TOTAL = Math.ceil((PER * SIZE * SIZE) / ((LONG[0] + LONG[1]) / 2) / BATCH) * BATCH

export const fiberOf = (id: number) => {
        const a = Math.imul(id, 5)
        const b = Math.imul(id, 7)
        const isCoarse = stir(b + 17) <= COARSE.odds
        const angle = (stir(a + 2) + stir(a + 3) + stir(a + 4) - 1.5) * Math.PI * (1 - LEAN)
        const long = pick(LONG, stir(b + 11)) * (isCoarse ? COARSE.long : 1)
        return { id, x: stir(a) * SIZE, y: stir(a + 1) * SIZE, angle, long }
}

const knot = (x: number, y: number, wrap: number) => stir(Math.imul(((x % wrap) + wrap) % wrap, 7919) + Math.imul(((y % wrap) + wrap) % wrap, 104729) + wrap * 31)

const cloud = (x: number, y: number, wrap: number) => {
        const ix = Math.floor(x * wrap)
        const iy = Math.floor(y * wrap)
        const fx = x * wrap - ix
        const fy = y * wrap - iy
        const ux = fx * fx * (3 - 2 * fx)
        const uy = fy * fy * (3 - 2 * fy)
        return (knot(ix, iy, wrap) * (1 - ux) + knot(ix + 1, iy, wrap) * ux) * (1 - uy) + (knot(ix, iy + 1, wrap) * (1 - ux) + knot(ix + 1, iy + 1, wrap) * ux) * uy
}

export const massOf = (id: number) => {
        const a = Math.imul(id, 5)
        const b = Math.imul(id, 7)
        const x = stir(a)
        const y = stir(a + 1)
        const floc = 1 + FLOC * ((cloud(x, y, 60) + cloud(x + 0.37, y + 0.37, 158) * 0.6 + cloud(x + 0.11, y + 0.11, 23) * 0.8) / 2.4 - 0.5) * 2
        const isCoarse = stir(b + 17) <= COARSE.odds
        const order = (Math.floor(id / BATCH) + 0.5) / (TOTAL / BATCH)
        return { weight: (floc * (0.6 + 0.8 * stir(b + 13))) / PER, top: Math.pow(order, TOP) + (isCoarse ? COARSE.lift : 0) }
}

export const shapeOf = (id: number, MICRO: any) => {
        const b = Math.imul(id, 7)
        return { wide: pick(MICRO.wide, stir(b + 13)), pitch: pick(MICRO.twist, stir(b + 23)), phase: stir(b + 29) * TAU, curl: (stir(b + 31) - 0.5) * MICRO.curl, mark: stir(b + 37) * TAU }
}
