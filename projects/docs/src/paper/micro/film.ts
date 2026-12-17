import { clamp, float, max } from 'three/tsl'
import { DEPTH, SAG } from './const'
import type { Strand } from './types'

const NEAR = 4

export const film = (items: Strand[], bases: any[], fines: any) => {
        const skirts = items.map((m, i) => bases[i].add(m.thick.mul(0.5)).sub(max(m.gap, 0).mul(SAG)).toVar())
        const crest = skirts.reduce((a: any, s: any) => max(a, s)).toVar()
        const pulls = skirts.map((s: any) => clamp(s.sub(crest).div(NEAR).add(1), 0, 1).toVar())
        const weights = pulls.map((p: any) => p.mul(p).toVar())
        const total = weights.reduce((a: any, w: any) => a.add(w)).toVar()
        const top = skirts.reduce((a: any, s: any, i: number) => a.add(s.mul(weights[i])), float(0)).div(total).div(DEPTH).toVar()
        const far = items.reduce((a: any, m: Strand, i: number) => a.add(max(m.gap, 0).mul(weights[i])), float(0)).div(total).toVar()
        const span = fines.mul(clamp(total.sub(1), 0, 1).mul(0.75).add(0.25)).toVar()
        const thin = clamp(float(1).sub(far.div(span)), -3, 1).toVar()
        return { top, thin, span }
}
