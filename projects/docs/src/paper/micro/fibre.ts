import { abs, clamp, float, floor, fract, max, min, mix, pow, select, sin, smoothstep, sqrt, uint, vec2 } from 'three/tsl'
import { SOFT, THICK, THIN, UNIT } from './const'
import { frame, sway } from './frame'
import { byte, hash, remix } from './hash'
import type { Layer, Site, Strand } from './types'

const strands = (site: Site, layer: Layer, f: any, warp: any, dense: any, ply: number): Strand[] => {
        const ja = f.a.div(uint(layer.cells)).toVar()
        const s = f.a
                .sub(ja.mul(uint(layer.cells)))
                .toFloat()
                .add(f.af)
                .div(layer.cells)
                .add(warp.x.div(layer.pitch))
                .add(ply * 0.5)
                .toVar()
        const jo = floor(s).toVar()
        const side = select(s.sub(jo).greaterThan(0.5), float(1), float(-1))
        const ib = f.b.div(uint(layer.reach)).toVar()
        const tb = f.b
                .sub(ib.mul(uint(layer.reach)))
                .toFloat()
                .add(f.bf)
                .div(layer.reach)
                .toVar()
        const stretch = max(warp.z.add(1), 0.5).toVar()
        const gap = float(layer.pitch)
                .div(sqrt(stretch.mul(stretch).add(warp.y.mul(warp.y))))
                .toVar()
        const lean = vec2(stretch.mul(-layer.n).sub(warp.y.mul(layer.m)), stretch.mul(layer.m).sub(warp.y.mul(layer.n))).toVar()
        const length = layer.reach / UNIT / layer.norm
        const strand = (off: any): Strand => {
                const jf = jo.add(off)
                const j = ja
                        .add(uint(jf.add(layer.count)))
                        .mod(uint(layer.count))
                        .toVar()
                const t = tb.add(j.mul(uint(layer.skew)).mod(uint(layer.count)).toFloat().div(layer.count)).toVar()
                const tau = fract(t).toVar()
                const seed = hash(j, ib.add(uint(floor(t))).mod(uint(layer.turns)), layer.salt + ply * 7919)
                const more = remix(seed)
                const spin = fract(tau.mul(floor(byte(more, 2).mul(3.4))).add(byte(more, 3)))
                const flat = abs(smoothstep(0.44, 0.56, spin).mul(2).sub(1)).toVar()
                const size = mix(float(layer.thin), float(layer.wide), pow(byte(seed, 1), 1.5))
                const edge = sin(tau.mul(length / 6.1).add(byte(more, 3).mul(6.28)))
                        .mul(0.025)
                        .add(sin(tau.mul(length / 2.3).add(byte(more, 1).mul(6.28))).mul(0.012))
                const half = min(size.mul(0.5), gap.mul(0.48))
                        .mul(mix(0.4, 1, flat))
                        .mul(edge.add(1))
                        .toVar()
                const room = max(float(0.5).sub(half.div(gap)), 0).mul(1.9)
                const stray = byte(seed, 2)
                        .sub(0.5)
                        .mul(0.5)
                        .add(sin(tau.mul(length / 90).add(byte(seed, 3).mul(6.28))).mul(0.22))
                const across = s.sub(jf).sub(0.5).sub(stray.mul(room)).mul(gap).toVar()
                const count = clamp(floor(half.mul(2).div(mix(16, 34, byte(more, 0)))), 1, 2).toVar()
                const wide = across.div(half).mul(0.5).add(0.5).toVar()
                const lane = wide
                        .add(sin(wide.mul(6.28).add(byte(more, 2).mul(6.28))).mul(0.1))
                        .add(sin(tau.mul(length / 120).add(byte(more, 1).mul(6.28))).mul(0.03))
                        .mul(count)
                const part = clamp(floor(lane), 0, count.sub(1)).toVar()
                const slim = half.div(count).toVar()
                const inner = lane.sub(part).sub(0.5).mul(2).toVar()
                const isRim = select(inner.lessThan(0), part.lessThan(0.5), part.greaterThan(count.sub(1.5)))
                const end = max(byte(more, 0).mul(0.3).sub(tau), tau.sub(byte(more, 1).mul(0.3).oneMinus())).mul(length)
                const isHere = byte(seed, 0).lessThan(dense.mul(layer.fill))
                const d = select(isHere, max(abs(across).sub(half), end), float(1000)).toVar()
                const reach = abs(across).toVar()
                const span = min(reach.add(site.lod.mul(0.5)), half)
                        .sub(max(reach.sub(site.lod.mul(0.5)), half.negate()))
                        .div(site.lod)
                const cut = clamp(float(0.5).sub(end.div(site.lod)), 0, 1)
                return {
                        cover: select(isHere, clamp(span, 0, 1).mul(cut), float(0)).toVar(),
                        soft: clamp(float(0.5).sub(d.div(SOFT)), 0, 1).toVar(),
                        gap: d,
                        off: inner.mul(slim).mul(select(isRim, float(1), float(0.3))),
                        run: tau.mul(length),
                        half: slim,
                        thick: mix(float(THIN), float(THICK), byte(more, 2)).mul(mix(1.5, 1, flat)),
                        tube: byte(more, 2).mul(byte(more, 2)),
                        time: byte(seed, 3)
                                .mul(0.98)
                                .add(layer.index * 0.0004 + ply * 0.0002),
                        seed: seed.add(uint(part).mul(uint(2654435761))),
                        lean,
                }
        }
        return [strand(float(0)), strand(side)]
}

const merge = ([a, b]: Strand[]): Strand => {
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
                tube: pick('tube'),
                time: pick('time'),
                seed: pick('seed'),
                lean: a.lean,
        }
}

export const fibres = (site: Site, layer: Layer, dense: any) => {
        const f = frame(site, layer.m, layer.n)
        const warps = sway(f, layer)
        return [0, 1].map((ply) => merge(strands(site, layer, f, warps[ply], dense, ply)))
}
