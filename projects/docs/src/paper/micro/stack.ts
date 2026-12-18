import { abs, clamp, dot, float, max, mix, select, sin, smoothstep, vec4 } from 'three/tsl'
import { DEPTH, EDGE, PLANE, POOL } from './const'
import { byte } from './hash'
import type { Strand } from './types'

const SHARP = 60

const ORDER = 200

export const BED = (PLANE - POOL) / DEPTH

const group = (list: any[], fill: number) => {
        const rows = Array.from({ length: Math.ceil(list.length / 4) }, (_, r) => [0, 1, 2, 3].map((c) => list[r * 4 + c] ?? float(fill)))
        return rows.map((row) => vec4(row[0], row[1], row[2], row[3]).toVar())
}

export const dome = (m: Strand, lod: any) => {
        const side = clamp(abs(m.off).div(m.half), 0, 1)
        const flat = side.mul(side).toVar()
        const blur = smoothstep(0.5, 2, lod.div(m.half))
        return mix(mix(flat.mul(flat), flat, m.tube), mix(0.2, 0.333, m.tube), blur).mul(EDGE)
}

const twist = (m: Strand) => m.off.mul(sin(m.run.div(70).add(byte(m.seed, 2).mul(6.28)))).mul(0.12)

export const pile = (items: Strand[], lod: any) => {
        const loads = group(
                items.map((m) => m.soft.mul(m.thick)),
                0,
        )
        const times = group(
                items.map((m) => m.time),
                0,
        )
        const over = (m: Strand) => loads.reduce((acc: any, load: any, g: number) => acc.add(dot(load, clamp(times[g].sub(m.time).mul(ORDER).add(0.5), 0, 1))), float(0))
        const rims = items.map((m) => float(PLANE).sub(over(m)).add(m.soft.mul(m.thick).mul(0.5)).toVar())
        return {
                rims,
                tops: items.map((m, i) =>
                        max(
                                rims[i]
                                        .sub(m.thick.mul(dome(m, lod)))
                                        .add(twist(m))
                                        .div(DEPTH),
                                BED,
                        ).toVar(),
                ),
        }
}

export const sight = (covers: any[], tops: any[]) => {
        const cs = group(covers, 0)
        const zs = group(tops, 0)
        const seen = (cover: any, top: any) => {
                const pass = zs.map((z: any, g: number) => cs[g].mul(clamp(z.sub(top).mul(SHARP).add(0.5), 0, 1)).oneMinus())
                const all = pass.reduce((a: any, p: any) => a.mul(p)).toVar()
                return cover.mul(all.x.mul(all.y).mul(all.z).mul(all.w)).div(cover.mul(0.5).oneMinus()).toVar()
        }
        return covers.map((cover, i) => seen(cover, tops[i]))
}

export const under = ([a, b]: Strand[], lod: any) => {
        const level = (m: Strand) =>
                float(PLANE - POOL - 1)
                        .sub(m.time.mul(4))
                        .sub(m.thick.mul(dome(m, lod)))
                        .div(DEPTH)
                        .toVar()
        const [la, lb] = [level(a), level(b)]
        const isTop = la.greaterThan(lb)
        const low = mix(float(0.22), select(isTop, lb, la), select(isTop, b.cover, a.cover))
        return mix(low, select(isTop, la, lb), select(isTop, a.cover, b.cover)).toVar()
}
