import { MeshPhysicalNodeMaterial } from 'three/webgpu'
import { color, float, mix, smoothstep, step, texture, uv, vec2 } from 'three/tsl'
import { woodTexture } from './texture'
import { sdfTexture } from '../sdf'
import type { PieceType, Side } from '../../const'

const BACK_A: Partial<Record<PieceType, number>> = { FU: 0.66, KA: 0.59, HI: 0.62 }

export const spPieceMaterial = (type: PieceType, side: Side, seed: number) => {
        const name = type === 'OU' && side === 'gote' ? 'GYOKU' : type
        const backA = BACK_A[type] ?? 0.6
        const ox = (seed * 0.317) % 1
        const oy = (seed * 0.531) % 1
        const m = new MeshPhysicalNodeMaterial()
        const u = uv()
        const back = step(0.5, u.x)
        const glyph = vec2(u.x, u.y.add(back.mul(backA - 0.6).add(0.1)))
        const sdf = texture(sdfTexture(name), glyph).r
        const ink = smoothstep(0.49, 0.53, sdf)
        const wood = texture(woodTexture('wood'), vec2(u.y, u.x).mul(0.5).add(vec2(ox, oy))).rgb
        const inkCol = mix(color('#150e08'), color('#8f2318'), back)
        m.colorNode = mix(wood, inkCol, ink.mul(0.94))
        m.roughnessNode = mix(float(0.45), float(0.2), ink)
        m.clearcoat = 0.25
        m.clearcoatRoughness = 0.35
        return m
}
