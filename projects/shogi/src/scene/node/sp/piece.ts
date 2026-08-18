import { MeshPhysicalNodeMaterial } from 'three/webgpu'
import { color, float, mix, smoothstep, step, texture, uv, vec2 } from 'three/tsl'
import { woodTexture } from './texture'
import { sdfTexture, sdfUv } from '../sdf'
import type { PieceType, Side } from '../../../game'

export const spPieceMaterial = (type: PieceType, side: Side, seed: number) => {
        const name = type === 'OU' && side === 'gote' ? 'GYOKU' : type
        const ox = (seed * 0.317) % 1
        const oy = (seed * 0.531) % 1
        const m = new MeshPhysicalNodeMaterial()
        const u = uv()
        const back = step(0.5, u.x)
        const sdf = texture(sdfTexture(name), sdfUv(type)).r
        const ink = smoothstep(0.49, 0.53, sdf)
        const wood = texture(woodTexture('wood'), vec2(u.y, u.x).mul(0.5).add(vec2(ox, oy))).rgb
        const inkCol = mix(color('#150e08'), color('#8f2318'), back)
        m.colorNode = mix(wood, inkCol, ink.mul(0.94))
        m.roughnessNode = mix(float(0.45), float(0.2), ink)
        m.clearcoat = 0.25
        m.clearcoatRoughness = 0.35
        return m
}
