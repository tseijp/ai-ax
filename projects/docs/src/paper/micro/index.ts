import { Fn, clamp, float, floor, fract, length, max, min, mix, normalize, select, smoothstep, uint, vec2, vec4 } from 'three/tsl'
import { DEPTH, FAR, FINES, SPAN, UNIT, snap } from './const'
import { fibres } from './fibre'
import { film, veil } from './film'
import { cost, gate, meter } from './hash'
import { DEEP, LAYERS } from './layer'
import { expose, scope } from './scope'
import { skin } from './skin'
import { BED, pile, sight, under } from './stack'
import { cloud } from './warp'
import type { Site, Strand } from './types'

export { DEPTH } from './const'

export { cost, expose, scope }

const HIGH = 0.6953

const FULL = 0.9966

const LOW = 0.13

const wrap = (cell: any) => cell.sub(floor(cell.div(SPAN)).mul(SPAN))

const spin = (lean: any) => vec2(lean.x.mul(lean.x).sub(lean.y.mul(lean.y)), lean.x.mul(lean.y).mul(2)).div(lean.dot(lean))

export const axis = (grain: any) => {
        const reach = length(grain)
        const flat = vec2(reach.add(grain.x), grain.y)
        const steep = vec2(grain.y, reach.sub(grain.x))
        return normalize(select(grain.x.greaterThanEqual(0), flat, steep).add(vec2(1e-5, 0))).mul(reach)
}

const createGrid = (least: number) =>
        Fn(
                ([cell, sub, lod]: any) => {
                        meter.log = []
                        meter.floor = least
                        const site: Site = { x: uint(cell.x).toVar(), y: uint(cell.y).toVar(), fx: sub.x, fy: sub.y, lod }
                        const dense = cloud(site, snap(2600 * UNIT), 91)
                                .x.mul(0.05)
                                .add(1)
                                .toVar()
                        const out = vec4(dense.mul(HIGH), min(dense.mul(FULL), 1), 0, 0).toVar()
                        gate(lod, FAR, () => {
                                const crowd = dense.sub(1).mul(10).add(1)
                                const items = LAYERS.flatMap((layer) => fibres(site, layer, crowd))
                                const { rims, tops } = pile(items, lod)
                                const fines = clamp(
                                        cloud(site, snap(330 * UNIT), 97)
                                                .x.mul(2.2)
                                                .add(0.6),
                                        0.4,
                                        1,
                                ).mul(2 * FINES)
                                const sheet = film(items, rims, fines)
                                const lace = veil(site, sheet.thin)
                                const levels = [...tops, sheet.top]
                                const seen = sight([...items.map((m: Strand) => m.cover), lace.alpha], levels)
                                const bare = seen.reduce((a: any, v: any) => a.sub(v), float(1)).max(0)
                                const ground = mix(float(BED), max(sheet.top.sub(4 / DEPTH), BED), lace.zone)
                                        .sub(LOW)
                                        .toVar()
                                const height = seen.reduce((a: any, v: any, i: number) => a.add(v.mul(levels[i])), bare.mul(ground)).toVar()
                                const solid = seen.reduce((a: any, v: any, i: number) => a.add(v.mul(smoothstep(0.35, 0.55, levels[i]))), float(0))
                                const grain = items.reduce((a: any, m: Strand, i: number) => a.add(spin(m.lean).mul(seen[i])), vec2(0))
                                gate(lod, 10, () => {
                                        const best = seen
                                                .slice(0, items.length)
                                                .reduce((a: any, v: any) => max(a, v))
                                                .toVar()
                                        const pick = (key: keyof Strand) => items.reduce((a: any, m: Strand, i: number) => select(seen[i].greaterThanEqual(best), m[key], a), items[0][key]).toVar()
                                        const relief = skin(pick('run'), pick('off'), pick('half'), pick('thick'), pick('seed'), lod)
                                        height.addAssign(relief.mul(best).add(lace.lift.mul(seen[items.length])).div(DEPTH))
                                        height.addAssign(bare.mul(under(fibres(site, DEEP, float(1)), lod).sub(ground)).mul(lod.div(10).oneMinus()))
                                })
                                out.assign(mix(vec4(height, solid, grain), out, smoothstep(FAR * 0.3, FAR, lod)))
                        })
                        meter.floor = 0
                        return out
                },
                { cell: 'vec2', sub: 'vec2', lod: 'float', return: 'vec4' },
        )

const grid = createGrid(0)

export const createMicro = (least: number) => {
        const coarse = createGrid(least)
        return Fn(
                ([p, lod]: any) => {
                        const q = p.mul(UNIT).toVar()
                        const cell = floor(q).toVar()
                        return coarse(wrap(cell), q.sub(cell), lod)
                },
                { p: 'vec2', lod: 'float', return: 'vec4' },
        )
}

export const field = Fn(
        ([base, local, lod]: any) => {
                const q = local.mul(UNIT).toVar()
                const cell = floor(base.mul(UNIT).add(0.5)).add(floor(q))
                return grid(wrap(cell), fract(q), lod)
        },
        { base: 'vec2', local: 'vec2', lod: 'float', return: 'vec4' },
)
