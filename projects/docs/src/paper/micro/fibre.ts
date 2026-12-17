import { abs, clamp, float, floor, fract, max, min, mix, pow, select, smoothstep, sqrt, uint, vec2 } from 'three/tsl'
import { SOFT, SPAN, THICK, THIN, UNIT } from './const'
import { byte, hash, remix } from './hash'
import type { Bend, Layer, Site, Strand } from './types'

const frame = (site: Site, layer: Layer) => {
        const { m, n } = layer
        const k = Math.abs(n)
        const last = uint(SPAN - 1)
        const yn = n < 0 ? last.sub(site.y) : site.y
        const fyn = n < 0 ? site.fy.oneMinus() : site.fy
        const xn = n > 0 ? last.sub(site.x) : site.x
        const fxn = n > 0 ? site.fx.oneMinus() : site.fx
        const a = site.x.mul(uint(m)).add(yn.mul(uint(k))).toVar()
        const b = site.y.mul(uint(m)).add(xn.mul(uint(k))).toVar()
        return { a, af: site.fx.mul(m).add(fyn.mul(k)), b, bf: site.fy.mul(m).add(fxn.mul(k)) }
}

export const strands = (site: Site, layer: Layer, warp: Bend, dense: any): Strand[] => {
        const { a, af, b, bf } = frame(site, layer)
        const ja = a.div(uint(layer.cells)).toVar()
        const s = a.sub(ja.mul(uint(layer.cells))).toFloat().add(af).div(layer.cells).add(warp.shift.div(layer.pitch)).toVar()
        const jo = floor(s).toVar()
        const side = select(s.sub(jo).greaterThan(0.5), float(1), float(-1))
        const ib = b.div(uint(layer.reach)).toVar()
        const tb = b.sub(ib.mul(uint(layer.reach))).toFloat().add(bf).div(layer.reach).toVar()
        const stretch = max(warp.across.add(1), 0.4).toVar()
        const gap = float(layer.pitch).div(sqrt(stretch.mul(stretch).add(warp.along.mul(warp.along)))).toVar()
        const lean = vec2(stretch.mul(-layer.n).sub(warp.along.mul(layer.m)), stretch.mul(layer.m).sub(warp.along.mul(layer.n))).toVar()
        const length = layer.reach / UNIT / layer.norm
        const strand = (off: any): Strand => {
                const jf = jo.add(off)
                const j = ja.add(uint(jf.add(layer.count))).mod(uint(layer.count)).toVar()
                const t = tb.add(j.mul(uint(layer.skew)).mod(uint(layer.count)).toFloat().div(layer.count)).toVar()
                const tau = fract(t).toVar()
                const seed = hash(j, ib.add(uint(floor(t))).mod(uint(layer.turns)), layer.salt)
                const more = remix(seed)
                const spin = fract(tau.mul(floor(byte(more, 2).mul(6))).add(byte(more, 3)))
                const flat = abs(smoothstep(0.4, 0.6, spin).mul(2).sub(1)).toVar()
                const size = mix(float(layer.thin), float(layer.wide), pow(byte(seed, 1), 1.5))
                const half = min(size.mul(0.5), gap.mul(0.48)).mul(mix(0.32, 1, flat)).toVar()
                const room = max(float(0.5).sub(half.div(gap)), 0).mul(1.9)
                const across = s.sub(jf).sub(0.5).sub(byte(seed, 2).sub(0.5).mul(room)).mul(gap).toVar()
                const end = max(byte(more, 0).mul(0.3).sub(tau), tau.sub(byte(more, 1).mul(0.3).oneMinus())).mul(length)
                const isHere = byte(seed, 0).lessThan(dense.mul(layer.fill))
                const d = select(isHere, max(abs(across).sub(half), end), float(1000)).toVar()
                const thick = mix(float(THIN), float(THICK), byte(more, 2)).mul(mix(1.8, 1, flat))
                const reach = abs(across).toVar()
                const span = min(reach.add(site.lod.mul(0.5)), half).sub(max(reach.sub(site.lod.mul(0.5)), half.negate())).div(site.lod)
                const cut = clamp(float(0.5).sub(end.div(site.lod)), 0, 1)
                return {
                        cover: select(isHere, clamp(span, 0, 1).mul(cut), float(0)).toVar(),
                        soft: clamp(float(0.5).sub(d.div(SOFT)), 0, 1).toVar(),
                        gap: d,
                        off: across,
                        run: tau.mul(length),
                        half,
                        thick,
                        time: byte(seed, 3).mul(0.98).add(layer.index * 0.0004),
                        seed,
                        lean,
                }
        }
        return [strand(float(0)), strand(side)]
}

export const merge = ([a, b]: Strand[]): Strand => {
        const isFirst = a.gap.lessThanEqual(b.gap)
        const pick = (key: keyof Strand) => select(isFirst, a[key], b[key]).toVar()
        return {
                cover: min(a.cover.add(b.cover), 1).toVar(),
                soft: min(a.soft.add(b.soft), 1).toVar(),
                gap: min(a.gap, b.gap).toVar(),
                off: pick('off'),
                run: pick('run'),
                half: pick('half'),
                thick: pick('thick'),
                time: pick('time'),
                seed: pick('seed'),
                lean: a.lean,
        }
}
