import { If, uint } from 'three/tsl'

export const meter = { limit: Infinity, floor: 0, log: [] as number[] }

const U = (n: number) => uint(n >>> 0)

const scramble = (h: any) => {
        const a = h
                .bitXor(h.shiftRight(U(15)))
                .mul(U(0x2c1b3c6d))
                .toVar()
        const b = a
                .bitXor(a.shiftRight(U(12)))
                .mul(U(0x297a2d39))
                .toVar()
        return b.bitXor(b.shiftRight(U(15))).toVar()
}

export const hash = (i: any, j: any, salt: number) => {
        meter.log.push(meter.limit)
        return scramble(
                i
                        .mul(U(0x9e3779b1))
                        .bitXor(j.mul(U(0x85ebca77)))
                        .add(U(salt)),
        )
}

export const remix = (h: any) =>
        h
                .mul(U(0x9e3779b1))
                .bitXor(h.shiftRight(U(13)))
                .toVar()

export const byte = (h: any, n: number) =>
        h
                .shiftRight(U(8 * n))
                .bitAnd(U(255))
                .toFloat()
                .mul(1 / 255)

export const gate = (lod: any, limit: number, fn: () => void) => {
        const floor = meter.floor
        if (limit <= floor) return
        const run = () => {
                const before = { limit: meter.limit, floor: meter.floor }
                meter.limit = Math.min(before.limit, limit)
                meter.floor = floor
                fn()
                Object.assign(meter, before)
        }
        If(lod.lessThan(limit), run)
}

export const cost = (lod: number) => meter.log.filter((limit) => lod < limit).length
