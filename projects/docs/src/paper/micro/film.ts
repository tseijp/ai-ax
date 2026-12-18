import { clamp, float, max, mix, smoothstep } from 'three/tsl'
import { DEPTH, EDGE, SAG } from './const'
import { gate } from './hash'
import { BED } from './stack'
import { tangle } from './tangle'
import type { Site, Strand } from './types'

const NEAR = 4

export const film = (items: Strand[], rims: any[], fines: any) => {
        const skirts = items.map((m, i) => rims[i].sub(m.thick.mul(EDGE)).sub(0.4).sub(max(m.gap, 0).mul(SAG)).toVar())
        const crest = skirts.reduce((a: any, s: any) => max(a, s)).toVar()
        const weights = skirts.map((s: any) => clamp(s.sub(crest).div(NEAR).add(1), 0, 1).pow(2).toVar())
        const total = weights.reduce((a: any, w: any) => a.add(w)).toVar()
        const top = max(
                skirts
                        .reduce((a: any, s: any, i: number) => a.add(s.mul(weights[i])), float(0))
                        .div(total)
                        .div(DEPTH),
                BED,
        ).toVar()
        const far = items
                .reduce((a: any, m: Strand, i: number) => a.add(max(m.gap, 0).mul(weights[i])), float(0))
                .div(total)
                .toVar()
        const span = fines.mul(clamp(total.sub(1), 0, 1).mul(0.75).add(0.25)).toVar()
        return { top, thin: clamp(float(1).sub(far.div(span)), -3, 1).toVar() }
}

export const veil = (site: Site, thin: any) => {
        const zone = smoothstep(-2.5, -1.5, thin).toVar()
        const fill = mix(0.42, 0.97, smoothstep(-0.6, 0.7, thin)).toVar()
        const alpha = fill.toVar()
        const lift = float(0).toVar()
        gate(site.lod, 5, () => {
                const mat = tangle(site, fill)
                alpha.assign(mat.alpha)
                lift.assign(mat.lift)
        })
        return { alpha, zone, lift }
}
