import { MeshPhysicalNodeMaterial } from 'three/webgpu'
import { abs, clamp, color, float, floor, fract, hash, length, mix, normalLocal, oneMinus, positionLocal, smoothstep, step, uv, vec2, vec3 } from 'three/tsl'
import { shade3, stripe } from './wood'
import { noiseTex } from './noise'
import { BOARD_W, BOARD_D, GRID_W, GRID_D, CELL_W, CELL_D } from '../const'

const lineDist = (t: any) => abs(fract(t.add(0.5)).sub(0.5))
const project = (p: any) => vec2(p.x.add(p.y.mul(0.35)), p.z.mul(0.7).add(p.y.mul(0.5)))
const signed = (c: any) => c.sub(0.5).mul(2)

export const boardMaterial = () => {
        const m = new MeshPhysicalNodeMaterial()
        const p = positionLocal
        const n = normalLocal
        const side = oneMinus(abs(n.y))
        const endMask = step(0.5, abs(n.z))
                .mul(step(abs(n.x), abs(n.z)))
                .mul(step(abs(n.y), 0.5))
        const q = project(p)
        const t1 = noiseTex(q.mul(1.2))
        const t2 = noiseTex(q.mul(3))
        const t3 = noiseTex(q.mul(8))
        const wob = signed(t1.r)
        const wobBig = signed(t2.r)
        const broadL = signed(t1.a).mul(0.26).add(signed(t2.b).mul(0.14)).add(0.5)
        const hueT = signed(t2.g).mul(0.5).add(0.5)
        const streak = signed(t3.b).mul(0.5).add(0.5)
        const densS = signed(t3.g)
        const dens = densS.mul(0.5).add(0.5)
        const ms = signed(t2.a)
        const moku = smoothstep(0.38, 0.6, ms)
        const presence = smoothstep(0.35, 0.7, signed(t1.b).mul(0.5).add(0.5))
        const s = p.x.add(p.y.mul(0.35).mul(side))
        const phase = s.mul(2400).add(wob.mul(8)).add(wobBig.mul(18)).add(densS.mul(1.5))
        const msPhase = ms.mul(55).add(wob.mul(3))
        const phaseAll = mix(phase, msPhase, moku)
        const line = smoothstep(0.84, 0.98, stripe(phaseAll))
        const w = hash(floor(phaseAll.div(2 * Math.PI).add(0.25)).add(11))
        const strength = smoothstep(0.78, 0.96, w).mul(0.75).add(0.25)
        const flick = smoothstep(0.2, 0.8, streak).mul(0.6).add(0.4)
        const bundle = clamp(presence.mul(flick).add(moku.mul(0.5)), 0, 1)
        const fineTerm = line.mul(strength).mul(bundle).mul(0.45)
        const gm = clamp(float(0.58).add(broadL.mul(0.42)).sub(fineTerm).sub(moku.mul(0.05)), 0, 1)
        const r = length(vec2(p.x.sub(0.03), p.y.add(0.16))).add(wob.mul(0.003))
        const ring = smoothstep(0.4, 0.9, stripe(r.mul(1100)))
        const ringAmp = dens.mul(0.45).add(0.55)
        const ge = clamp(float(0.54).add(broadL.mul(0.46)).sub(ring.mul(ringAmp).mul(0.4)), 0, 1)
        const grain = mix(gm, ge, endMask)
        const tint = mix(vec3(0.97, 1.0, 1.04), vec3(1.05, 0.98, 0.92), hueT)
        const base = shade3(grain, '#b98d5c', '#e3c69a', '#f2e0c0')
                .mul(tint)
                .mul(oneMinus(side.mul(0.06)))
        const gx = uv().x.sub(0.5).mul(BOARD_W)
        const gz = uv().y.sub(0.5).mul(BOARD_D)
        const lx = gx.add(GRID_W / 2).div(CELL_W)
        const lz = gz.add(GRID_D / 2).div(CELL_D)
        const inGrid = step(abs(gx), GRID_W / 2 + 0.0004).mul(step(abs(gz), GRID_D / 2 + 0.0004))
        const vl = oneMinus(smoothstep(0.00022, 0.0004, lineDist(lx).mul(CELL_W)))
        const hl = oneMinus(smoothstep(0.00022, 0.0004, lineDist(lz).mul(CELL_D)))
        const sd = length(vec2(abs(gx).sub(CELL_W * 1.5), abs(gz).sub(CELL_D * 1.5)))
        const star = oneMinus(smoothstep(0.0015, 0.0021, sd))
        const topFace = step(0.5, n.y)
        const ink = clamp(vl.add(hl).add(star), 0, 1).mul(inGrid).mul(topFace)
        m.colorNode = mix(base, color('#191008'), ink.mul(0.94))
        m.roughnessNode = mix(float(0.45).sub(dens.mul(0.04)).add(line.mul(0.05)), float(0.26), ink)
        m.anisotropy = 0.4
        m.anisotropyRotation = Math.PI / 2
        m.clearcoat = 0.13
        m.clearcoatRoughness = 0.35
        return m
}
