import * as THREE from 'three/webgpu'
import { extend } from '@react-three/fiber'
import { envScene, pieceMaterial } from './node'
import type { PieceType, Side } from './const'
extend(THREE as any)
const mats = new Map<string, any>()
export const pieceMat = (type: PieceType, side: Side, seed: number) => {
        const key = `${type}-${side}-${seed}`
        if (!mats.has(key)) mats.set(key, pieceMaterial(type, side, seed))
        return mats.get(key)
}
export const hourNow = () => new Date().getHours() + new Date().getMinutes() / 60
export const createRenderer = async (props: any) => {
        const renderer = new THREE.WebGPURenderer({ ...props, antialias: true })
        await renderer.init()
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.12
        renderer.shadowMap.enabled = true
        renderer.shadowMap.type = THREE.PCFSoftShadowMap
        return renderer
}
export const applyEnvironment = (renderer: any, scene: any) => {
        const pmrem = new THREE.PMREMGenerator(renderer)
        const env = pmrem.fromScene(envScene(hourNow()) as any, 0.04)
        scene.environment = env.texture
        scene.environmentIntensity = 0.35
}
