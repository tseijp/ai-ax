import { Color, MeshPhysicalNodeMaterial } from 'three/webgpu'
import { clamp, cos, float, mix, normalLocal, normalize, oneMinus, positionLocal, smoothstep, step, texture, transformNormalToView, uniform, uv, vec2, vec3 } from 'three/tsl'
import { shade3, stripe } from './wood'
import { fbm4, fbm8, fbm16, soft4 } from './noise'
import { sdfTexture } from './sdf'
import { ENGRAVE_DEPTH, SDF_SIZE } from '../const'
import type { PieceType, Side } from '../const'

const FRONT_A = 0.6
const BACK_A: Partial<Record<PieceType, number>> = { FU: 0.66, KA: 0.59, HI: 0.62 }
const frac = (x: number) => x - Math.floor(x)

export const pieceMaterial = (type: PieceType, side: Side, seed: number) => {
        const name = type === 'OU' && side === 'gote' ? 'GYOKU' : type
        const m = new MeshPhysicalNodeMaterial()
        const inkFront = uniform(new Color('#150e08'))
        const inkBack = uniform(new Color('#8f2318'))
        const map = sdfTexture(name)
        const u = uv()
        const back = step(0.5, u.x)
        const lift = mix(float(FRONT_A - 0.5), float((BACK_A[type] ?? FRONT_A) - 0.5), back)
        const su = vec2(u.x, u.y.add(lift))
        const e = 1.5 / SDF_SIZE
        const sdf = texture(map, su).r
        const gx = texture(map, su.add(vec2(e, 0))).r.sub(texture(map, su.sub(vec2(e, 0))).r)
        const gy = texture(map, su.add(vec2(0, e))).r.sub(texture(map, su.sub(vec2(0, e))).r)
        const ink = smoothstep(0.49, 0.53, sdf)
        const carve = smoothstep(0.49, 0.56, sdf)
        const wall = smoothstep(0.46, 0.49, sdf).mul(oneMinus(smoothstep(0.56, 0.6, sdf)))
        const rnd = (a: number) => frac(Math.sin(seed * 12.9898 + a * 78.233) * 43758.5453)
        const freqK = 0.7 + rnd(1) * 0.6
        const toraAmt = Math.min(1, rnd(2) * rnd(2) * 1.4)
        const toraLo = 0.05 + rnd(3) * 0.3
        const tint = 0.97 + rnd(4) * 0.06
        const warm = (rnd(5) - 0.5) * 0.07
        const knotAmt = rnd(6) < 0.4 ? 0 : 0.05 + rnd(7) * 0.09
        const driftAmp = 0.0025 + rnd(8) * 0.002
        const s1 = (seed * 0.173) % 1
        const s2 = (seed * 0.317) % 1
        const s3 = (seed * 0.457) % 1
        const px = positionLocal.x
        const pz = positionLocal.z
        const uvA = vec2(px.mul(12).add(s1), pz.mul(3.5).add(s1 * 1.7 + 0.31))
        const uvB = vec2(px.mul(4).add(s2), pz.mul(16).add(s2 * 2.3 + 0.57))
        const uvC = vec2(px.mul(6).add(positionLocal.y.mul(3)).add(s3), pz.mul(6).add(s3 * 1.3 + 0.83))
        const drift = fbm4(uvA)
        const broad = fbm8(uvA).mul(0.5).add(0.5)
        const streak = fbm16(uvA)
        const sway = soft4(uvB)
        const tora = smoothstep(toraLo, toraLo + 0.4, fbm4(uvC)).mul(toraAmt)
        const micro = fbm16(uvC)
        const knot = smoothstep(0.48, 0.8, micro)
        const phase = px.add(drift.mul(driftAmp)).mul(1700 * freqK).add(sway.mul(1.8)).add(streak.mul(0.6))
        const fine = stripe(phase)
        const vis = smoothstep(-0.45, 0.35, streak.add(drift.mul(0.35)).add(micro.mul(0.25)))
        const line = smoothstep(0.5, 0.68, fine).mul(vis)
        const grain = clamp(broad.mul(0.62).add(streak.mul(0.12)).add(micro.mul(0.08)).add(0.34).sub(line.mul(0.34)), 0, 1)
        const plain = shade3(grain, '#b0824f', '#dcb787', '#f4deb0')
        const flame = shade3(grain, '#bd8c55', '#e6c691', '#f9e8bd')
        const hue = mix(vec3(0.985, 0.99, 1.015), vec3(1.03, 1.0, 0.955), streak.mul(0.5).add(0.5))
        const base = mix(plain, flame, tora).mul(hue).mul(vec3((1 + warm) * tint, tint, (1 - warm) * tint)).mul(oneMinus(knot.mul(knotAmt)))
        const inkCol = mix(inkFront, inkBack, back)
        const tSign = mix(float(1), float(-1), back)
        const bump = cos(phase).mul(vis).mul(0.07)
        const grad = vec3(gx.mul(tSign), float(0), gy.negate()).mul(wall).mul(6)
        m.colorNode = mix(base, inkCol, ink.mul(0.94))
        m.roughnessNode = mix(float(0.46).sub(tora.mul(0.06)).sub(line.mul(0.06)).add(micro.mul(0.03)).add(streak.mul(0.025)).add(broad.mul(0.04).sub(0.02)), float(0.2), carve)
        m.normalNode = transformNormalToView(normalize(normalLocal.add(grad).add(vec3(bump, float(0), sway.mul(0.025)))))
        m.positionNode = positionLocal.sub(normalLocal.mul(carve.mul(ENGRAVE_DEPTH)))
        m.clearcoat = 0.3
        m.clearcoatNode = float(0.28).add(tora.mul(0.1)).add(streak.mul(0.05))
        m.clearcoatRoughnessNode = float(0.3).add(streak.mul(0.08)).sub(tora.mul(0.05))
        return m
}
