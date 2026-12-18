import { Fn, mix, smoothstep, vec3, vec4 } from 'three/tsl'
import { BLACK, CYAN, KEY, MAGENTA, YELLOW } from './const'
import { absorb } from './ink'

export const C = absorb(CYAN)

export const M = absorb(MAGENTA)

export const Y = absorb(YELLOW)

export const K = absorb(BLACK)

const solve = (rest: any, own: number, a: any, pa: number, b: any, pb: number) => {
        const other = a.mul(pa).oneMinus().mul(b.mul(pb).oneMinus())
        return rest.div(other).oneMinus().div(own).clamp(0, 1)
}

const sweep = (rest: any, ink: any) => {
        const c = solve(rest.r, C[0], ink.y, M[0], ink.z, Y[0]).toVar()
        const m = solve(rest.g, M[1], c, C[1], ink.z, Y[1]).toVar()
        const y = solve(rest.b, Y[2], c, C[2], m, M[2])
        return vec3(c, m, y)
}

export const pass = (ink: any) => {
        const c = ink.x.mul(vec3(...C)).oneMinus()
        const m = ink.y.mul(vec3(...M)).oneMinus()
        const y = ink.z.mul(vec3(...Y)).oneMinus()
        const k = ink.w.mul(vec3(...K)).oneMinus()
        return c.mul(m).mul(y).mul(k)
}

export const separate = Fn(([aim, detail]: any[]) => {
        const k = vec3(...K)
        const goal = aim.max(k.oneMinus()).toVar()
        const dark = goal.oneMinus().div(k)
        const most = dark.r.min(dark.g).min(dark.b).clamp(0, 1).toVar()
        const key = most.mul(mix(smoothstep(KEY[0], KEY[1], most), 1, detail)).toVar()
        const rest = goal.div(key.mul(k).oneMinus()).min(1).toVar()
        const ink = rest.oneMinus().div(vec3(C[0], M[1], Y[2])).clamp(0, 1).toVar()
        const trim = () => {
                ink.assign(sweep(rest, ink))
                const over = goal.div(pass(vec4(ink, key)).max(0.0001))
                const worst = over.r.max(over.g).max(over.b).max(1)
                key.assign(key.mul(K[0]).oneMinus().mul(worst).oneMinus().div(K[0]).max(0))
                rest.assign(goal.div(key.mul(k).oneMinus()).min(1))
        }
        trim()
        trim()
        ink.assign(sweep(rest, ink))
        return vec4(ink, key)
})
