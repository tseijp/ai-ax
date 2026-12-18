import { abs, clamp, float, floor, fract, length, max, min, mix, smoothstep, uint, vec2, vec3 } from 'three/tsl'
import { SPAN, UNIT, snap } from './const'
import { gate, hash } from './hash'
import { cloud, ease, rate, split, tilt } from './warp'
import type { Site } from './types'

const BENDS = snap(30 * UNIT)

const PULL = 320

const FAMILIES = 6

const RATE = 3

const SWING = 1.3

const OCTAVES = [
        {
                sizes: [17, 10],
                limit: 5,
                salt: 301,
                ramps: [
                        [1, 1],
                        [1, -1],
                ],
        },
        {
                sizes: [6, 9],
                limit: 2.5,
                salt: 303,
                ramps: [
                        [1, 0],
                        [0, 1],
                ],
        },
        {
                sizes: [3, 2],
                limit: 1,
                salt: 307,
                ramps: [
                        [1, 1],
                        [-1, 1],
                ],
        },
]

const move = (site: Site, dx: any, dy: any): Site => {
        const [tx, ty] = [site.fx.add(dx.mul(UNIT)).toVar(), site.fy.add(dy.mul(UNIT)).toVar()]
        const [ix, iy] = [floor(tx).toVar(), floor(ty).toVar()]
        const wrap = (cell: any, hop: any) =>
                cell
                        .add(uint(SPAN - 4096))
                        .add(uint(hop.add(4096)))
                        .mod(uint(SPAN))
                        .toVar()
        return { x: wrap(site.x, ix), y: wrap(site.y, iy), fx: tx.sub(ix), fy: ty.sub(iy), lod: site.lod }
}

const swirl = (site: Site, sizes: number[], salt: number) => {
        const [u, v] = [split(site.x, site.fx, sizes[0]), split(site.y, site.fy, sizes[1])]
        const knots = [hash(u.here, v.here, salt), hash(u.next, v.here, salt), hash(u.here, v.next, salt), hash(u.next, v.next, salt)]
        const [gx, gy] = [knots.map((h) => tilt(h, 20)), knots.map((h) => tilt(h, 8))]
        const [su, sv] = [ease(u.rest), ease(v.rest)]
        const [x, y] = [u.rest, v.rest]
        const wave = (ax: any[], ay: any[]) => {
                const dots = [ax[0].mul(x).add(ay[0].mul(y)), ax[1].mul(x.sub(1)).add(ay[1].mul(y)), ax[2].mul(x).add(ay[2].mul(y.sub(1))), ax[3].mul(x.sub(1)).add(ay[3].mul(y.sub(1)))].map((d) => d.toVar())
                const blend = (k: any[]) => mix(mix(k[0], k[1], su), mix(k[2], k[3], su), sv)
                const low = mix(dots[0], dots[1], su).toVar()
                const high = mix(dots[2], dots[3], su).toVar()
                return vec3(mix(low, high, sv), blend(ax).add(rate(x).mul(mix(dots[1].sub(dots[0]), dots[3].sub(dots[2]), sv))), blend(ay).add(rate(y).mul(high.sub(low)))).toVar()
        }
        return {
                x,
                y,
                fields: [
                        wave(gx, gy),
                        wave(
                                gy.map((g) => g.negate()),
                                gx,
                        ),
                ],
        }
}

export const tangle = (site: Site, fill: any) => {
        const each = float(1)
                .sub(fill.oneMinus().pow(1 / FAMILIES))
                .toVar()
        const wide = each.div(RATE).toVar()
        const gap = float(1).toVar()
        const lift = float(0).toVar()
        const bend = cloud(site, BENDS, 331)
        const at = move(site, bend.y.mul(PULL), bend.z.mul(PULL))
        OCTAVES.forEach((o) => {
                const sizes = o.sizes.map((size) => snap(size * UNIT))
                const reach = Math.sqrt(sizes[0] * sizes[1]) / UNIT
                const broad = wide.mul(reach).toVar()
                const hits = [each.toVar(), each.toVar()]
                gate(site.lod, o.limit, () => {
                        const fade = site.lod.div(o.limit).oneMinus().toVar()
                        const net = swirl(at, sizes, o.salt)
                        net.fields.forEach((f: any, i: number) => {
                                const [a, b] = o.ramps[i]
                                const phase = net.x
                                        .mul(a)
                                        .add(net.y.mul(b))
                                        .add(f.x.mul(SWING))
                                        .add(0.5 * i)
                                const steep = length(
                                        vec2(
                                                f.y
                                                        .mul(SWING)
                                                        .add(a)
                                                        .mul(UNIT / sizes[0]),
                                                f.z
                                                        .mul(SWING)
                                                        .add(b)
                                                        .mul(UNIT / sizes[1]),
                                        ),
                                ).add(0.05 / reach)
                                const far = abs(fract(phase).sub(0.5)).div(steep).toVar()
                                const girth = broad.mul(mix(0.45, 1.3, smoothstep(-0.3, 0.3, net.fields[1 - i].x))).toVar()
                                const hit = clamp(girth.sub(far).div(site.lod).add(0.5), 0, min(girth.mul(2).div(site.lod), 1))
                                hits[i].assign(mix(each, hit, fade))
                                const round = max(float(1).sub(far.div(girth).mul(far.div(girth))), 0)
                                lift.assign(max(lift, round.mul(girth).mul(0.35).mul(fade)))
                        })
                })
                gap.mulAssign(hits[0].oneMinus().mul(hits[1].oneMinus()))
        })
        return { alpha: gap.oneMinus().toVar(), lift }
}
