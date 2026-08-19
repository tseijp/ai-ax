import * as THREE from 'three/webgpu'
import { RectAreaLightTexturesLib } from 'three/addons/lights/RectAreaLightTexturesLib.js'
import { extend } from '@react-three/fiber'
import { envScene, pieceMaterial, boardMaterial, standMaterial, tatamiMaterial, pcssFilter } from './node'
import { spBoardMaterial, spPieceMaterial, spStandMaterial, spFloorMaterial } from './node/sp'
import { floorGeometry } from './model'
import type { PieceType, Side } from '../game'
import type { LayoutMode } from './const'
extend(THREE as any)
const mats = new Map<string, any>()
export const pieceMat = (type: PieceType, side: Side, seed: number, mode: LayoutMode) => {
        const key = `${type}-${side}-${seed}-${mode}`
        const hit = mats.get(key)
        if (hit) return hit
        const mat = mode === 'sp' ? spPieceMaterial(type, side, seed) : pieceMaterial(type, side, seed)
        mats.set(key, mat)
        return mat
}
const tables = new Map<LayoutMode, any>()
export const tableAssets = (mode: LayoutMode) => {
        const hit = tables.get(mode)
        if (hit) return hit
        const pc = mode === 'pc'
        const assets = {
                matBoard: pc ? boardMaterial() : spBoardMaterial(),
                matStand: pc ? standMaterial() : spStandMaterial(),
                matFloor: pc ? tatamiMaterial() : spFloorMaterial(),
                geoFloor: floorGeometry(mode),
        }
        tables.set(mode, assets)
        return assets
}
export const hourNow = () => new Date().getHours() + new Date().getMinutes() / 60
export const createRenderer = async (props: any) => {
        ;(THREE as any).RectAreaLightNode.setLTC(RectAreaLightTexturesLib.init())
        const renderer = new THREE.WebGPURenderer({ ...props, antialias: true })
        await renderer.init()
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.12
        renderer.shadowMap.enabled = true
        renderer.shadowMap.type = SHADOW_FILTER === 'vsm' ? THREE.VSMShadowMap : THREE.PCFSoftShadowMap
        return renderer
}
const SHADOW_FILTER = 'vsm' as 'vsm' | 'pcss' | 'pcfsoft'
export const applyShadow = (light: any, mode: LayoutMode) => {
        if (!light) return
        const pc = mode === 'pc'
        light.castShadow = pc
        light.shadow.filterNode = pc && SHADOW_FILTER === 'pcss' ? pcssFilter : null
}
let shadowMode: LayoutMode | null = null
export const applyShadowMode = (renderer: any, scene: any, mode: LayoutMode) => {
        if (shadowMode === mode) return
        shadowMode = mode
        renderer.shadowMap.enabled = mode === 'pc'
        scene.traverse((o: any) => {
                if (o.material) o.material.needsUpdate = true
        })
}
export const applyEnvironment = (renderer: any, scene: any) => {
        const pmrem = new THREE.PMREMGenerator(renderer)
        const env = pmrem.fromScene(envScene(hourNow()) as any, 0.04)
        scene.environment = env.texture
        scene.environmentIntensity = 0.25
}
