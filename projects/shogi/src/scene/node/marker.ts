import { Color, MeshBasicNodeMaterial } from 'three/webgpu'
import { abs, color, length, max, min, mix, oneMinus, pow, sin, smoothstep, time, uv, vec2 } from 'three/tsl'
import { lightRig } from './light'

const litBoard = () => {
        const rig = lightRig(new Date().getHours() + new Date().getMinutes() / 60)
        const glow = new Color(rig.sunColor).multiplyScalar(rig.sunIntensity * 0.5)
        glow.add(new Color(rig.ambientColor).multiplyScalar(rig.ambientIntensity))
        glow.add(new Color(rig.skyColor).multiplyScalar(rig.hemiIntensity))
        const lit = new Color('#e3c69a').multiply(glow)
        return new Color(lit.r / (1 + lit.r), lit.g / (1 + lit.g), lit.b / (1 + lit.b))
}

const markTone = (dh: number, dl: number) => {
        const hsl = { h: 0, s: 0, l: 0 }
        litBoard().getHSL(hsl)
        const l = hsl.l > 0.5 ? hsl.l - dl : hsl.l + dl
        return new Color().setHSL(hsl.h + dh, Math.min(0.62, hsl.s + 0.18), Math.min(0.86, Math.max(0.14, l)))
}

export const highlightMaterial = () => {
        const m = new MeshBasicNodeMaterial()
        const p = uv().sub(0.5)
        const q = abs(p).sub(vec2(0.34, 0.34))
        const d = length(max(q, vec2(0, 0))).add(min(max(q.x, q.y), 0)).sub(0.1)
        const breath = sin(time.mul(2.2)).mul(0.5).add(0.5)
        const edge = oneMinus(smoothstep(0.0, 0.045, abs(d)))
        const fill = oneMinus(smoothstep(-0.02, 0.02, d)).mul(0.1)
        m.colorNode = mix(color(markTone(0.05, 0.2)), color(markTone(0.1, 0.13)), breath.mul(0.35))
        m.opacityNode = edge.mul(breath.mul(0.25).add(0.45)).add(fill)
        m.transparent = true
        m.depthWrite = false
        return m
}

export const contactMaterial = () => {
        const m = new MeshBasicNodeMaterial()
        const d = length(uv().sub(0.5)).mul(2)
        m.colorNode = color('#0a0806')
        m.opacityNode = pow(oneMinus(smoothstep(0.1, 0.95, d)), 1.5).mul(0.5)
        m.transparent = true
        m.depthWrite = false
        return m
}
