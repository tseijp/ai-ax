import { Fn, clamp, float, floor, fract, max, mix, select, smoothstep, uint, vec2, vec4 } from 'three/tsl'
import { DEPTH, FAR, FINES, SPAN, UNIT, snap } from './const'
import { merge, strands } from './fibre'
import { film } from './film'
import { cost, gate, meter } from './hash'
import { cells, thread } from './lace'
import { LAYERS } from './layer'
import { expose, scope } from './scope'
import { skin } from './skin'
import { pile, sight } from './stack'
import { bend, cloud, clouds } from './warp'
import type { Site, Strand } from './types'

export { DEPTH } from './const'

export { cost, expose, scope }

const wrap = (cell: any) => cell.sub(floor(cell.div(SPAN)).mul(SPAN))

const spin = (lean: any) => vec2(lean.x.mul(lean.x).sub(lean.y.mul(lean.y)), lean.x.mul(lean.y).mul(2)).div(lean.dot(lean))

const veil = (site: Site, thin: any) => {
        const alpha = float(0.9).mul(smoothstep(-0.05, 0.3, thin)).toVar()
        const wire = float(0).toVar()
        gate(site.lod, 6, () => {
                const big = cells(site, snap(11 * UNIT), 131)
                const isOpen = big.tone.greaterThan(thin.mul(1.5).sub(0.1))
                const isKept = big.link.lessThan(thin.mul(0.25).add(0.6))
                const rope = thread(big.edge, max(thin, 0).mul(1.4).add(0.3), site.lod).mul(float(isKept))
                alpha.assign(select(isOpen, rope, float(1)).mul(select(isOpen, 0.25, 0.92)).add(select(isOpen, rope.mul(0.75), 0)))
                gate(site.lod, 1, () => {
                        const small = cells(site, snap(1.9 * UNIT), 137)
                        const isHole = small.tone.greaterThan(max(thin, 0).mul(0.25).add(0.7))
                        const hair = thread(small.edge, max(thin, 0).mul(0.2).add(0.09), site.lod)
                        const sheet = select(isHole, hair, float(1))
                        const cobweb = hair.mul(float(small.link.lessThan(0.22)))
                        wire.assign(hair.mul(float(small.link.lessThan(0.3))))
                        alpha.assign(select(isOpen, max(rope, cobweb), sheet))
                })
        })
        return { alpha, wire }
}

const grid = Fn(
        ([cell, sub, lod]: any) => {
                meter.log = []
                const site: Site = { x: uint(cell.x).toVar(), y: uint(cell.y).toVar(), fx: sub.x, fy: sub.y, lod }
                const dense = cloud(site, snap(2600 * UNIT), 91).x.mul(0.5).add(1).toVar()
                const out = vec4(dense.mul(0.45), dense.mul(0.8), 0, 0).toVar()
                gate(lod, FAR, () => {
                        const fields = clouds(site)
                        const items = LAYERS.map((layer) => merge(strands(site, layer, bend(fields, layer), dense)))
                        const { bases, tops } = pile(items)
                        const fines = clamp(fields[1].x.div(160).add(0.5), 0.05, 1).mul(2 * FINES)
                        const sheet = film(items, bases, fines)
                        const lace = veil(site, sheet.thin)
                        const cover = lace.alpha.mul(clamp(sheet.thin.add(3).mul(sheet.span).div(lod), 0, 1)).toVar()
                        const seen = sight([...items.map((m: Strand) => m.cover), cover], [...tops, sheet.top])
                        const height = seen.reduce((a: any, v: any, i: number) => a.add(v.mul([...tops, sheet.top][i])), float(0)).toVar()
                        const solid = seen.reduce((a: any, v: any, i: number) => a.add(v.mul(smoothstep(0.18, 0.38, [...tops, sheet.top][i]))), float(0))
                        const grain = items.reduce((a: any, m: Strand, i: number) => a.add(spin(m.lean).mul(seen[i])), vec2(0))
                        gate(lod, 8, () => {
                                const best = seen.slice(0, items.length).reduce((a: any, v: any) => max(a, v)).toVar()
                                const pick = (key: keyof Strand) => items.reduce((a: any, m: Strand, i: number) => select(seen[i].greaterThanEqual(best), m[key], a), items[0][key]).toVar()
                                const relief = skin(pick('run'), pick('off'), pick('half'), pick('thick'), pick('seed'), lod)
                                height.addAssign(relief.add(lace.wire.mul(0.15)).mul(best).div(DEPTH))
                        })
                        out.assign(mix(vec4(height, solid, grain), out, smoothstep(FAR * 0.3, FAR, lod)))
                })
                return out
        },
        { cell: 'vec2', sub: 'vec2', lod: 'float', return: 'vec4' }
)

export const micro = Fn(
        ([p, lod]: any) => {
                const q = p.mul(UNIT).toVar()
                const cell = floor(q).toVar()
                return grid(wrap(cell), q.sub(cell), lod)
        },
        { p: 'vec2', lod: 'float', return: 'vec4' }
)

export const field = Fn(
        ([base, local, lod]: any) => {
                const q = local.mul(UNIT).toVar()
                const cell = floor(base.mul(UNIT).add(0.5)).add(floor(q))
                return grid(wrap(cell), fract(q), lod)
        },
        { base: 'vec2', local: 'vec2', lod: 'float', return: 'vec4' }
)
