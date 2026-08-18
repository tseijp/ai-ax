import { Color, MeshPhysicalNodeMaterial } from 'three/webgpu'
import { clamp, float, mix, normalLocal, normalize, oneMinus, positionLocal, smoothstep, step, texture, transformNormalToView, uniform, uv, vec2, vec3 } from 'three/tsl'
import { shade3, softNoise, stripe, warpNoise } from './wood'
import { sdfTexture } from './sdf'
import { ENGRAVE_DEPTH, SDF_SIZE } from '../const'
import type { PieceType, Side } from '../const'

export const pieceMaterial = (type: PieceType, side: Side, seed: number) => {
        const name = type === 'OU' && side === 'gote' ? 'GYOKU' : type
        const m = new MeshPhysicalNodeMaterial()
        const seedU = uniform(seed)
        const inkFront = uniform(new Color('#150e08'))
        const inkBack = uniform(new Color('#8f2318'))
        const map = sdfTexture(name)
        const u = uv()
        const e = 1.5 / SDF_SIZE
        const sdf = texture(map, u).r
        const gx = texture(map, u.add(vec2(e, 0))).r.sub(texture(map, u.sub(vec2(e, 0))).r)
        const gy = texture(map, u.add(vec2(0, e))).r.sub(texture(map, u.sub(vec2(0, e))).r)
        const ink = smoothstep(0.49, 0.53, sdf)
        const carve = smoothstep(0.49, 0.56, sdf)
        const wall = smoothstep(0.46, 0.49, sdf).mul(oneMinus(smoothstep(0.56, 0.6, sdf)))
        const back = step(0.5, u.x)
        const p = positionLocal.add(vec3(seedU.mul(0.731), seedU.mul(0.413), seedU.mul(1.077)))
        const wob = warpNoise(p, 40, 12, 40, 3, 1)
        const fine = stripe(p.x.add(p.y.mul(0.18)).mul(5200).add(wob.mul(3)))
        const broad = softNoise(p, 30)
        const tora = smoothstep(0.62, 0.8, softNoise(p.mul(vec3(0.35, 2.2, 0.35)), 40))
        const grain = clamp(fine.mul(0.22).add(broad.mul(0.78)), 0, 1)
        const base = mix(shade3(grain, '#c9ad74', '#e0cc96', '#f1e3b2'), shade3(grain, '#d8bd80', '#eedcaa', '#f8eec8'), tora)
        const inkCol = mix(inkFront, inkBack, back)
        const tSign = mix(float(1), float(-1), back)
        const grad = vec3(gx.mul(tSign), float(0), gy.negate()).mul(wall).mul(6)
        m.colorNode = mix(base, inkCol, ink.mul(0.94))
        m.roughnessNode = mix(float(0.5).sub(tora.mul(0.12)).sub(fine.mul(0.04)), float(0.2), carve)
        m.normalNode = transformNormalToView(normalize(normalLocal.add(grad)))
        m.positionNode = positionLocal.sub(normalLocal.mul(carve.mul(ENGRAVE_DEPTH)))
        m.clearcoat = 0.18
        m.clearcoatRoughness = 0.4
        return m
}
