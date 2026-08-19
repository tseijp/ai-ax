import { MeshPhysicalNodeMaterial } from 'three/webgpu'
import { clamp, float, length, mix, positionLocal, sin, smoothstep, vec2 } from 'three/tsl'
import { noiseTex } from './noise'
import { shade3 } from './wood'

export const standMaterial = () => {
        const m = new MeshPhysicalNodeMaterial()
        const p = positionLocal
        const qx = p.x.add(p.y.mul(0.35))
        const qz = p.z.add(p.y.mul(0.2))
        const q = vec2(qx, qz)
        const s1 = noiseTex(q.mul(4.5).add(vec2(0.13, 0.71)))
        const low = s1.r.sub(0.5).mul(2)
        const mid = s1.g.sub(0.5).mul(2)
        const midB = s1.b.sub(0.5).mul(2)
        const drift = s1.a.sub(0.5).mul(2)
        const s2 = noiseTex(q.mul(40))
        const fine = s2.b.sub(0.5).mul(2)
        const r = length(vec2(qx.mul(1.15).add(0.06).add(low.mul(0.09)), qz.mul(0.7).add(mid.mul(0.1))))
        const ring = sin(r.mul(150).add(low.mul(4)).add(mid.mul(2.5))).mul(0.5).add(0.5)
        const band = smoothstep(0.32, 0.68, ring)
        const curl = clamp(mid.mul(0.35).add(midB.mul(0.3)).add(0.5), 0, 1)
        const g = clamp(band.mul(0.55).add(curl.mul(0.45)), 0, 1).mul(0.85).add(0.08)
        const warmth = clamp(low.mul(0.8).add(drift.mul(0.35)).add(0.5), 0, 1)
        const red = shade3(g, '#5f3e2d', '#7d583c', '#97724e')
        const olive = shade3(g, '#61492a', '#7e673a', '#9c8352')
        const pore = fine.mul(0.5).add(0.5)
        m.colorNode = mix(red, olive, warmth).mul(float(0.95).add(pore.mul(0.06)))
        m.roughnessNode = float(0.6).add(band.sub(0.5).mul(0.12)).add(mid.mul(0.04)).add(pore.mul(0.05))
        m.clearcoat = 0.05
        m.clearcoatRoughnessNode = float(0.6).add(low.mul(0.1))
        return m
}
