import { abs, cos, exp, float, floor, mix, sin, smoothstep, uint } from 'three/tsl'
import { byte, gate, hash, remix } from './hash'

const knot = (iu: any, iv: any, seed: any, salt: number) => hash(uint(iu.add(8192)).bitXor(seed), uint(iv.add(8192)), salt)

const weave = (u: any, v: any, seed: any, salt: number) => {
        const [iu, iv] = [floor(u).toVar(), floor(v).toVar()]
        const [fu, fv] = [u.sub(iu).toVar(), v.sub(iv).toVar()]
        const [su, sv] = [fu.mul(fu).mul(fu.mul(-2).add(3)), fv.mul(fv).mul(fv.mul(-2).add(3))]
        const at = (di: number, dj: number) => byte(knot(iu.add(di), iv.add(dj), seed, salt), 1)
        return mix(mix(at(0, 0), at(1, 0), su), mix(at(0, 1), at(1, 1), su), sv).toVar()
}

const fade = (lod: any, limit: number) => lod.div(limit).oneMinus().clamp(0, 1)

const ridge = (value: any) => abs(value.mul(2).sub(1)).oneMinus().pow(2)

export const skin = (run: any, off: any, half: any, thick: any, seed: any, lod: any) => {
        const more = remix(remix(seed))
        const relief = float(0).toVar()
        const dent = off.div(half.mul(0.4))
        relief.subAssign(
                thick
                        .mul(0.25)
                        .mul(smoothstep(0.5, 1, byte(more, 0)))
                        .mul(exp(dent.mul(dent).negate()))
                        .mul(fade(lod, 10)),
        )
        relief.addAssign(
                weave(run.div(22), off.div(6).add(byte(more, 1).mul(9)), seed, 53)
                        .sub(0.5)
                        .mul(1.1)
                        .mul(fade(lod, 10)),
        )
        gate(lod, 6, () => {
                const sway = weave(run.div(45), off.div(9).add(byte(more, 3).mul(7)), seed, 57)
                const pleat = ridge(weave(run.div(80), off.add(sway.mul(6)).div(4), seed, 55))
                relief.addAssign(pleat.sub(0.33).mul(0.5).mul(fade(lod, 6)))
        })
        gate(lod, 2, () => {
                const stir = weave(run.div(9), off.div(2.2), seed, 59)
                const patch = weave(run.div(40), off.div(5), seed, 61)
                const lines = off.div(byte(more, 1).mul(0.9).add(1)).add(stir.mul(4)).add(patch.mul(3))
                const crease = ridge(lines.sub(floor(lines))).mul(smoothstep(0.25, 0.6, patch).mul(0.8).add(0.2))
                relief.addAssign(crease.sub(0.2).mul(0.3).mul(fade(lod, 2)))
        })
        gate(lod, 0.6, () => {
                const turn = byte(more, 2).mul(0.3).add(0.3).mul(byte(more, 3).greaterThan(0.5).select(1, -1))
                const u = run.mul(cos(turn)).add(off.mul(sin(turn)))
                const v = off.mul(cos(turn)).sub(run.mul(sin(turn)))
                relief.addAssign(
                        ridge(weave(u.div(2.5), v.div(0.5), seed, 67))
                                .sub(0.3)
                                .mul(0.5)
                                .mul(fade(lod, 0.6)),
                )
        })
        gate(lod, 0.3, () => {
                relief.addAssign(weave(run.div(0.28), off.div(0.28), seed, 71).sub(0.5).mul(0.08).mul(fade(lod, 0.3)))
        })
        return relief
}
