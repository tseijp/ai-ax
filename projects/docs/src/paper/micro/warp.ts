import { uint, vec3 } from 'three/tsl'
import { SPAN, UNIT, snap } from './const'
import { hash } from './hash'
import type { Bend, Layer, Site } from './types'

const CLOUDS = [
        { size: snap(480 * UNIT), gain: 100, salt: 11 },
        { size: snap(760 * UNIT), gain: 160, salt: 23 },
        { size: snap(1180 * UNIT), gain: 250, salt: 37 },
]

export const split = (x: any, f: any, size: number) => {
        const cell = x.div(uint(size)).toVar()
        const rest = x.sub(cell.mul(uint(size))).toFloat().add(f).div(size).toVar()
        const next = cell.add(uint(1)).mod(uint(SPAN / size)).toVar()
        const last = cell.add(uint(SPAN / size - 1)).mod(uint(SPAN / size)).toVar()
        return { cell, next, last, rest }
}

const knot = (i: any, j: any, salt: number) => hash(i, j, salt).shiftRight(uint(8)).toFloat().mul(1 / 16777216)

const ease = (t: any) => t.mul(t).mul(t).mul(t.mul(t.mul(6).sub(15)).add(10)).toVar()

const rate = (t: any) => t.mul(t).mul(30).mul(t.oneMinus()).mul(t.oneMinus()).toVar()

export const cloud = (site: Site, size: number, salt: number) => {
        const a = split(site.x, site.fx, size)
        const b = split(site.y, site.fy, size)
        const [ea, eb] = [ease(a.rest), ease(b.rest)]
        const k0 = knot(a.cell, b.cell, salt).toVar()
        const k1 = knot(a.next, b.cell, salt).sub(k0).toVar()
        const k2 = knot(a.cell, b.next, salt).sub(k0).toVar()
        const k3 = knot(a.next, b.next, salt).sub(k0).sub(k1).sub(k2).toVar()
        const value = k0.add(k1.mul(ea)).add(k2.mul(eb)).add(k3.mul(ea).mul(eb))
        const dx = rate(a.rest).mul(k1.add(k3.mul(eb))).mul(UNIT / size)
        const dy = rate(b.rest).mul(k2.add(k3.mul(ea))).mul(UNIT / size)
        return vec3(value.sub(0.5), dx, dy).toVar()
}

export const clouds = (site: Site) => CLOUDS.map((c) => cloud(site, c.size, c.salt).mul(c.gain).toVar())

export const bend = (fields: any[], layer: Layer): Bend => {
        const sum = fields.reduce((acc: any, f: any, i: number) => acc.add(f.mul(layer.blend[i])), vec3(0)).toVar()
        const along = sum.y.mul(-layer.n / layer.norm).add(sum.z.mul(layer.m / layer.norm)).toVar()
        const across = sum.y.mul(layer.m / layer.norm).add(sum.z.mul(layer.n / layer.norm)).toVar()
        return { shift: sum.x, along, across }
}
