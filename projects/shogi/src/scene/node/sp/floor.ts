import { MeshPhysicalNodeMaterial } from 'three/webgpu'
import { texture, uv } from 'three/tsl'
import { woodTexture } from './texture'
import { FLOOR_SIZE } from '../../const'

const REPEAT = Math.round(FLOOR_SIZE / 1.05)

export const spFloorMaterial = () => {
        const m = new MeshPhysicalNodeMaterial()
        m.colorNode = texture(woodTexture('wood2'), uv().mul(REPEAT)).rgb.mul(0.82)
        m.roughness = 0.68
        return m
}
