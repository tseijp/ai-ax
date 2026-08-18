import { MeshPhysicalNodeMaterial } from 'three/webgpu'
import { dot, mix, texture, uv, vec3 } from 'three/tsl'
import { woodTexture } from './texture'

export const spStandMaterial = () => {
        const m = new MeshPhysicalNodeMaterial()
        const tex = texture(woodTexture('wood2'), uv()).rgb
        const grey = vec3(dot(tex, vec3(0.299, 0.587, 0.114)))
        m.colorNode = mix(tex, grey, 0.25).mul(0.85)
        m.roughness = 0.6
        m.clearcoat = 0
        return m
}
