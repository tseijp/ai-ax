import { MeshPhysicalNodeMaterial } from 'three/webgpu'
import {
        color,
        cos,
        float,
        floor,
        fract,
        hash,
        min,
        mix,
        normalLocal,
        normalize,
        oneMinus,
        sin,
        smoothstep,
        transformNormalToView,
        uv,
        vec3,
} from 'three/tsl'
import { fbm4, soft4 } from './noise'
import { TATAMI_PITCH, TATAMI_MAT_W, TATAMI_MAT_L, TATAMI_HERI } from '../model/floor'
import { FLOOR_SIZE } from '../const'

const RIDGE = (Math.PI * 2) / TATAMI_PITCH
const RIB = (Math.PI * 2) / 0.0022

export const tatamiMaterial = () => {
        const m = new MeshPhysicalNodeMaterial()
        const px = uv().x.mul(FLOOR_SIZE)
        const pz = uv().y.mul(FLOOR_SIZE)
        const ix = floor(px.div(TATAMI_MAT_W))
        const iz = floor(pz.div(TATAMI_MAT_L))
        const cx = fract(px.div(TATAMI_MAT_W)).mul(TATAMI_MAT_W)
        const cz = fract(pz.div(TATAMI_MAT_L)).mul(TATAMI_MAT_L)
        const wob = soft4(uv().mul(24))
        const wear = fbm4(uv().mul(0.7)).mul(0.5).add(0.5)
        const ribPhase = px.mul(RIB).add(wob.mul(2.5))
        const ridgePhase = pz.mul(RIDGE)
        const ridge = sin(ridgePhase)
        const rib = sin(ribPhase)
        const tint = hash(ix.add(iz.mul(63.1))).mul(0.05).add(0.975)
        const brightness = float(0.95).add(rib.mul(0.025)).add(ridge.mul(0.03)).mul(tint)
        const base = mix(color('#b9b494'), color('#d6cfae'), wear).mul(brightness)
        const heriDist = min(min(cx, float(TATAMI_MAT_W).sub(cx)), min(cz, float(TATAMI_MAT_L).sub(cz)))
        const heri = oneMinus(smoothstep(TATAMI_HERI * 0.85, TATAMI_HERI * 1.1, heriDist))
        const heriCol = color('#2a3040').mul(float(0.9).add(sin(px.mul(800)).mul(0.1)))
        m.colorNode = mix(base, heriCol, heri)
        m.roughnessNode = mix(float(0.72).sub(rib.mul(0.04)), float(0.6), heri)
        const gx = cos(ribPhase).mul(-0.45)
        const gz = cos(ridgePhase).mul(0.55)
        const grad = vec3(gx, 0, gz).mul(0.15).mul(oneMinus(heri))
        m.normalNode = transformNormalToView(normalize(normalLocal.add(grad)))
        m.sheen = 0.35
        m.sheenColor.set('#d9d3b2')
        m.sheenRoughness = 0.6
        return m
}
