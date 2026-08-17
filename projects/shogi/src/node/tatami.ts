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
        mod,
        normalLocal,
        normalize,
        oneMinus,
        sin,
        smoothstep,
        transformNormalToView,
        uv,
        vec3,
} from 'three/tsl'
import { softNoise, warpNoise } from './wood'
import { FLOOR_SIZE } from '../const'

const MAT_W = 0.88
const MAT_L = 1.76
const RIDGE = (Math.PI * 2) / 0.015
const RIB = (Math.PI * 2) / 0.0022

export const tatamiMaterial = () => {
        const m = new MeshPhysicalNodeMaterial()
        const px = uv().x.mul(FLOOR_SIZE)
        const pz = uv().y.mul(FLOOR_SIZE)
        const ix = floor(px.div(MAT_W))
        const iz = floor(pz.div(MAT_L))
        const parity = mod(ix.add(iz), 2)
        const cx = fract(px.div(MAT_W)).mul(MAT_W)
        const cz = fract(pz.div(MAT_L)).mul(MAT_L)
        const along = mix(pz, px, parity)
        const across = mix(px, pz, parity)
        const wob = softNoise(vec3(px, pz, 2.7), 30)
        const ridge = sin(across.mul(RIDGE).add(wob.mul(2)))
        const rib = sin(along.mul(RIB).add(wob.mul(6)))
        const gAcross = cos(across.mul(RIDGE).add(wob.mul(2))).mul(0.55)
        const gAlong = cos(along.mul(RIB).add(wob.mul(6))).mul(0.45)
        const gpx = mix(gAcross, gAlong, parity)
        const gpz = mix(gAlong, gAcross, parity)
        const wear = warpNoise(vec3(px, pz, 3.3), 0.9, 0.9, 0.9, 3, 0.5).add(0.5)
        const tint = hash(ix.add(iz.mul(63.1))).mul(0.1).add(0.95)
        const brightness = float(0.86).add(rib.mul(0.07)).add(ridge.mul(0.07)).mul(tint)
        const base = mix(color('#9da35e'), color('#c3b06b'), wear).mul(brightness)
        const heriDist = mix(min(cx, float(MAT_W).sub(cx)), min(cz, float(MAT_L).sub(cz)), parity)
        const heri = oneMinus(smoothstep(0.013, 0.017, heriDist))
        const heriCol = color('#222a40').mul(float(0.85).add(sin(along.mul(800)).mul(0.15)))
        m.colorNode = mix(base, heriCol, heri)
        m.roughnessNode = mix(float(0.68).sub(rib.mul(0.05)), float(0.55), heri)
        const grad = vec3(gpx, gpz, 0).mul(0.3).mul(oneMinus(heri))
        m.normalNode = transformNormalToView(normalize(normalLocal.add(grad)))
        m.sheen = 0.4
        m.sheenColor.set('#d6c98e')
        m.sheenRoughness = 0.6
        return m
}
