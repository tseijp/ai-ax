import { Fn, abs, exp, float, ivec2, max, min, pow, sqrt, uint, vec2, vec4 } from 'three/tsl'
import { DEPTH } from './const'

const TURNS = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [Math.cos((k + 0.5) * 0.7853982), Math.sin((k + 0.5) * 0.7853982)])

const NEAR = [1, 2, 3, 5, 8, 13, 21, 32]

const FAR = [48, 80, 128, 192]

export const scope = Fn(([fine, coarse, at, spot, pitch, span]: any) => {
        const tap = (x: number, y: number) => fine.load(at.add(ivec2(x, y))).x
        const here = fine.load(at).toVar()
        const rise = float(DEPTH).div(pitch).toVar()
        const [e, w, s, n] = [tap(1, 0).toVar(), tap(-1, 0).toVar(), tap(0, 1).toVar(), tap(0, -1).toVar()]
        const gx = e.sub(w).mul(0.5).mul(rise)
        const gy = s.sub(n).mul(0.5).mul(rise)
        const steep = gx.mul(gx).add(gy.mul(gy)).toVar()
        const tilt = float(1).sub(float(1).div(sqrt(steep.add(1))))
        const curl = e.add(w).add(s).add(n).sub(here.x.mul(4)).mul(rise).negate().toVar()
        const ray = ([cx, cy]: number[]) => {
                const near = NEAR.map((r) =>
                        tap(Math.round(cx * r), Math.round(cy * r))
                                .sub(here.x)
                                .mul(rise)
                                .div(Math.hypot(Math.round(cx * r), Math.round(cy * r))),
                )
                const far = FAR.map((r) =>
                        coarse
                                .sample(spot.add(vec2(cx * r, cy * r).div(span)))
                                .x.sub(here.x)
                                .mul(rise)
                                .div(r),
                )
                const lift = [...near, ...far].reduce((a: any, t: any) => max(a, t), float(0)).toVar()
                return float(1).sub(lift.div(sqrt(lift.mul(lift).add(1))))
        }
        const sky = TURNS.reduce((a: any, turn) => a.add(ray(turn)), float(0))
                .div(TURNS.length)
                .toVar()
        return vec4(tilt, curl, sky, here.x)
})

const dice = (at: any, salt: number) => {
        const a = uint(at.x)
                .mul(uint(0x9e3779b1))
                .bitXor(uint(at.y).mul(uint(0x85ebca77)))
                .add(uint(salt))
        const b = a.bitXor(a.shiftRight(uint(15))).mul(uint(0x2c1b3c6d))
        const c = b.bitXor(b.shiftRight(uint(12))).mul(uint(0x297a2d39))
        return c
                .bitXor(c.shiftRight(uint(15)))
                .shiftRight(uint(8))
                .toFloat()
                .mul(1 / 16777216)
}

const REACH = [-3, -2, -1, 0, 1, 2, 3, 4]

const TAPS = REACH.flatMap((y) => REACH.map((x) => ({ x, y, far: (x - 0.5) ** 2 + (y - 0.5) ** 2 })))

export const expose = Fn(([shade, at, look, tone, mode, lens]: any) => {
        const home = at.mul(2).toVar()
        const read = (x: number, y: number) => shade.load(min(max(home.add(ivec2(x, y)), ivec2(0)), ivec2(lens.y)))
        const bend = (v: any) => v.y.div(abs(v.y).mul(0.5).add(1))
        const signal = (v: any) =>
                look.x
                        .add(look.y.mul(v.x))
                        .add(look.z.mul(max(bend(v), 0)))
                        .sub(look.w.mul(max(bend(v).negate(), 0)))
                        .mul(pow(v.z, tone.x))
                        .mul(exp(max(lens.w.sub(v.w), 0).mul(lens.z).negate()))
        const fall = float(-0.5).div(lens.x.mul(lens.x)).toVar()
        const sum = vec4(0).toVar()
        const total = float(0).toVar()
        TAPS.forEach((t) => {
                const v = read(t.x, t.y).toVar()
                const w = exp(fall.mul(t.far)).toVar()
                sum.addAssign(vec4(signal(v), v.yzw).mul(w))
                total.addAssign(w)
        })
        const mean = sum.div(total).toVar()
        const noise = dice(at, 1).add(dice(at, 2)).add(dice(at, 3)).sub(1.5).mul(2)
        const gray = tone.y.add(tone.z.mul(mean.x)).add(tone.w.mul(noise).mul(sqrt(max(mean.x, 0.05))))
        const pick = mode.lessThan(0.5).select(gray, mode.lessThan(1.5).select(mean.w, mode.lessThan(2.5).select(mean.z, abs(mean.y))))
        return vec4(pick, pick, pick, 1)
})
