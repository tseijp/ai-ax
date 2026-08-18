import { MeshPhysicalNodeMaterial } from 'three/webgpu'
import { clamp, float, length, positionLocal, sin, vec2, vec3 } from 'three/tsl'
import { shade3, softNoise, warpNoise } from './wood'

export const standMaterial = () => {
        const m = new MeshPhysicalNodeMaterial()
        const p = positionLocal
        const wob = warpNoise(p, 16, 22, 16, 4, 1)
        const r = length(vec2(p.x.mul(1.3).add(0.05).add(wob.mul(0.05)), p.z.add(wob.mul(0.04))))
        const ring = sin(r.mul(320).add(wob.mul(6))).mul(0.5).add(0.5)
        const curl = softNoise(p.mul(vec3(6, 3, 6)), 4)
        const g = clamp(ring.mul(0.55).add(curl.mul(0.45)), 0, 1)
        const pore = softNoise(p, 700).mul(0.08)
        m.colorNode = shade3(g, '#5e3c1a', '#8a5c2a', '#b58448').mul(float(0.94).add(pore))
        m.roughnessNode = float(0.4).add(ring.mul(0.12)).sub(curl.mul(0.06))
        m.clearcoat = 0.25
        m.clearcoatRoughness = 0.35
        return m
}
