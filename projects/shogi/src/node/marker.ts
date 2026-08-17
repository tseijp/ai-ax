import { MeshBasicNodeMaterial } from 'three/webgpu'
import { abs, color, length, max, min, mix, oneMinus, pow, sin, smoothstep, time, uv, vec2 } from 'three/tsl'

export const highlightMaterial = () => {
        const m = new MeshBasicNodeMaterial()
        const p = uv().sub(0.5)
        const q = abs(p).sub(vec2(0.34, 0.34))
        const d = length(max(q, vec2(0, 0))).add(min(max(q.x, q.y), 0)).sub(0.1)
        const breath = sin(time.mul(2.2)).mul(0.5).add(0.5)
        const edge = oneMinus(smoothstep(0.0, 0.045, abs(d)))
        const fill = oneMinus(smoothstep(-0.02, 0.02, d)).mul(0.1)
        m.colorNode = mix(color('#d8bc60'), color('#cdd482'), breath.mul(0.35))
        m.opacityNode = edge.mul(breath.mul(0.25).add(0.45)).add(fill)
        m.transparent = true
        m.depthWrite = false
        return m
}

export const contactMaterial = () => {
        const m = new MeshBasicNodeMaterial()
        const d = length(uv().sub(0.5)).mul(2)
        m.colorNode = color('#0a0806')
        m.opacityNode = pow(oneMinus(smoothstep(0.1, 0.95, d)), 1.5).mul(0.4)
        m.transparent = true
        m.depthWrite = false
        return m
}
