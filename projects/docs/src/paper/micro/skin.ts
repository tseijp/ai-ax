import { abs, cos, exp, float, floor, mix, sin, uint } from 'three/tsl'
import { byte, gate, hash, remix } from './hash'

const weave = (u: any, v: any, seed: any, salt: number) => {
        const [iu, iv] = [floor(u).toVar(), floor(v).toVar()]
        const [fu, fv] = [u.sub(iu).toVar(), v.sub(iv).toVar()]
        const [su, sv] = [fu.mul(fu).mul(fu.mul(-2).add(3)), fv.mul(fv).mul(fv.mul(-2).add(3))]
        const knot = (di: number, dj: number) => byte(hash(uint(iu.add(di + 8192)).bitXor(seed), uint(iv.add(dj + 8192)), salt), 1)
        return mix(mix(knot(0, 0), knot(1, 0), su), mix(knot(0, 1), knot(1, 1), su), sv)
}

const fade = (lod: any, limit: number) => lod.div(limit).oneMinus().clamp(0, 1)

export const skin = (run: any, off: any, half: any, thick: any, seed: any, lod: any) => {
        const more = remix(remix(seed))
        const relief = float(0).toVar()
        const dent = off.div(half.mul(0.5))
        relief.subAssign(thick.mul(0.22).mul(byte(more, 0)).mul(exp(dent.mul(dent).negate())).mul(fade(lod, 8)))
        gate(lod, 2.4, () => {
                const fold = abs(weave(run.div(34), off.div(2.4).add(byte(more, 1).mul(9)), seed, 61).mul(2).sub(1)).oneMinus()
                relief.addAssign(fold.mul(fold).sub(0.33).mul(0.9).mul(fade(lod, 2.4)))
        })
        gate(lod, 0.6, () => {
                const turn = byte(more, 2).mul(0.3).add(0.35).mul(byte(more, 3).greaterThan(0.5).select(1, -1))
                const u = run.mul(cos(turn)).add(off.mul(sin(turn)))
                const v = off.mul(cos(turn)).sub(run.mul(sin(turn)))
                relief.addAssign(weave(u.div(7), v.div(0.55), seed, 67).sub(0.5).mul(0.3).mul(fade(lod, 0.6)))
        })
        gate(lod, 0.32, () => {
                relief.addAssign(weave(run.div(0.3), off.div(0.3), seed, 71).sub(0.5).mul(0.1).mul(fade(lod, 0.32)))
        })
        return relief
}
