import { abs, clamp, dot, float, max, min, sqrt, vec4 } from 'three/tsl'
import { DEPTH, THICK } from './const'
import type { Strand } from './types'

const SHARP = 60

const ORDER = 200

const group = (list: any[], fill: number) => {
        const rows = Array.from({ length: Math.ceil(list.length / 4) }, (_, r) => [0, 1, 2, 3].map((c) => list[r * 4 + c] ?? float(fill)))
        return rows.map((row) => vec4(row[0], row[1], row[2], row[3]).toVar())
}

const shape = (m: Strand) => {
        const round = min(m.thick.mul(0.5).div(m.half), 1)
        const edge = max(abs(m.off).div(m.half).sub(round.oneMinus()), 0).div(round)
        return sqrt(clamp(edge.mul(edge).oneMinus(), 0, 1)).mul(0.5).add(0.5)
}

export const pile = (items: Strand[]) => {
        const loads = group(items.map((m) => m.soft.mul(m.thick)), 0)
        const times = group(items.map((m) => m.time), 9)
        const under = (m: Strand) => loads.reduce((acc: any, load: any, g: number) => acc.add(dot(load, clamp(m.time.sub(times[g]).mul(ORDER).add(0.5), 0, 1))), float(0))
        const bases = items.map((m) => under(m).sub(m.soft.mul(m.thick).mul(0.5)).toVar())
        return { bases, tops: items.map((m, i) => bases[i].add(m.thick.mul(shape(m))).div(DEPTH).toVar()) }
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

export const MEAN = THICK / DEPTH
