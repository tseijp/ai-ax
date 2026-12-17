import { uniform, vec4 } from 'three/tsl'
import { HalfFloatType, NodeMaterial, QuadMesh, RenderTarget, Vector2 } from 'three/webgpu'
import { TILE } from '../const'
import { BAND, SPARE } from './const'
import type { WebGPURenderer } from 'three/webgpu'
import type { Pass } from './types'

export const createPass = (pass: Pass) => {
        const material = new NodeMaterial()
        material.colorNode = pass.color
        material.outputNode = pass.output
        return material
}

export const createPace = (renderer: WebGPURenderer) => {
        const band = new RenderTarget(TILE, BAND, { count: 2, type: HalfFloatType, depthBuffer: false })
        const beat = new RenderTarget(1, 1, { depthBuffer: false })
        const blank = createPass({ color: vec4(0), output: null })
        const quad = new QuadMesh()
        const spot = new Vector2()
        const top = uniform(0)
        const isFlip = (renderer.backend as any).isWebGLBackend === true
        let bands = 1
        let floor = Infinity
        let flying = 0
        let isDead = false
        const draw = (material: NodeMaterial, target: RenderTarget) => {
                if (isDead) return
                renderer.setRenderTarget(target)
                quad.material = material
                quad.render(renderer)
                renderer.setRenderTarget(null)
        }
        const move = (material: NodeMaterial, target: RenderTarget, row: number) => {
                top.value = row
                draw(material, band)
                spot.set(0, isFlip ? TILE - row - BAND : row)
                band.textures.forEach((map, i) => renderer.copyTextureToTexture(map, target.textures[i], null, spot))
        }
        const tune = (ms: number) => {
                floor = Math.min(floor, ms)
                if (ms - floor < SPARE) bands *= 2
                if (ms - floor > SPARE * 3) bands = Math.max(bands / 2, 1)
        }
        const land = (start: number) => {
                flying--
                tune(performance.now() - start)
        }
        const drop = () => {
                flying--
                isDead = true
        }
        const sync = () => {
                const start = performance.now()
                flying++
                draw(blank, beat)
                return renderer.readRenderTargetPixelsAsync(beat, 0, 0, 1, 1).then(() => land(start), drop)
        }
        const sweep = async (material: NodeMaterial, target: RenderTarget, mark = () => {}) => {
                const acks: Promise<void>[] = []
                let row = 0
                while (row < TILE && !isDead) {
                        await new Promise(requestAnimationFrame)
                        if (flying > 1 || isDead) continue
                        const rows = Array.from({ length: Math.min(bands, (TILE - row) / BAND) }, (_, i) => row + i * BAND)
                        rows.forEach((at) => move(material, target, at))
                        acks.push(sync().then(mark))
                        row += rows.length * BAND
                }
                await Promise.all(acks)
        }
        const clean = () => {
                const temps = [band, beat, blank]
                isDead = true
                temps.forEach((temp) => temp.dispose())
        }
        return { top, draw, sweep, clean }
}
