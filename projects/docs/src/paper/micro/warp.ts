import { mix, uint, vec3 } from 'three/tsl'
import { SPAN, UNIT } from './const'
import { hash } from './hash'
import type { Site } from './types'

export const split = (x: any, f: any, size: number) => {
        const cell = x.div(uint(size)).toVar()
        const rest = x
                .sub(cell.mul(uint(size)))
                .toFloat()
                .add(f)
                .div(size)
                .toVar()
        const here = cell.mod(uint(SPAN / size)).toVar()
        const next = cell
                .add(uint(1))
                .mod(uint(SPAN / size))
                .toVar()
        return { here, next, rest }
}

const knot = (i: any, j: any, salt: number) =>
        hash(i, j, salt)
                .shiftRight(uint(8))
                .toFloat()
                .mul(1 / 16777216)

export const ease = (t: any) =>
        t
                .mul(t)
                .mul(t)
                .mul(t.mul(t.mul(6).sub(15)).add(10))
                .toVar()

export const rate = (t: any) => t.mul(t).mul(30).mul(t.oneMinus()).mul(t.oneMinus()).toVar()

export const mesh = (a: any, b: any, salt: number) => {
        const [ea, eb] = [ease(a.rest), ease(b.rest)]
        const k0 = knot(a.here, b.here, salt).toVar()
        const k1 = knot(a.next, b.here, salt).sub(k0).toVar()
        const k2 = knot(a.here, b.next, salt).sub(k0).toVar()
        const k3 = knot(a.next, b.next, salt).sub(k0).sub(k1).sub(k2).toVar()
        const value = k0.add(k1.mul(ea)).add(k2.mul(eb)).add(k3.mul(ea).mul(eb))
        return vec3(value.sub(0.5), rate(a.rest).mul(k1.add(k3.mul(eb))), rate(b.rest).mul(k2.add(k3.mul(ea)))).toVar()
}

export const tilt = (h: any, shift: number) =>
        h
                .shiftRight(uint(shift))
                .bitAnd(uint(4095))
                .toFloat()
                .mul(2 / 4095)
                .sub(1)
                .toVar()

const slope = (u: any, v: any, [g00, g10, g01, g11]: any[]) => {
        const [su, sv] = [ease(u.rest), ease(v.rest)]
        const back = u.rest.sub(1).toVar()
        const [d00, d10, d01, d11] = [g00.mul(u.rest), g10.mul(back), g01.mul(u.rest), g11.mul(back)]
        const low = mix(d00, d10, su).toVar()
        const high = mix(d01, d11, su).toVar()
        const lean = mix(mix(g00, g10, su), mix(g01, g11, su), sv)
        const pull = mix(d10.sub(d00), d11.sub(d01), sv)
        return vec3(mix(low, high, sv), lean.add(rate(u.rest).mul(pull)), rate(v.rest).mul(high.sub(low))).toVar()
}

export const drift = (u: any, v: any, salt: number) => {
        const knots = [hash(u.here, v.here, salt), hash(u.next, v.here, salt), hash(u.here, v.next, salt), hash(u.next, v.next, salt)]
        return [20, 8].map((shift) =>
                slope(
                        u,
                        v,
                        knots.map((h) => tilt(h, shift)),
                ),
        )
}

export const cloud = (site: Site, size: number, salt: number) => {
        const field = mesh(split(site.x, site.fx, size), split(site.y, site.fy, size), salt)
        return vec3(field.x, field.yz.mul(UNIT / size)).toVar()
}
