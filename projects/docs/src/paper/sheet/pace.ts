import { uniform, vec4 } from 'three/tsl'
import { HalfFloatType, NodeMaterial, RenderTarget, Vector2 } from 'three/webgpu'
import { TILE } from '../const'
import { createQuad } from '../quad'
import { BAND, SPAN, SPARE } from './const'
import type { WebGPURenderer } from 'three/webgpu'
import type { Pass } from './types'

const COLS = TILE / SPAN
const BLOCKS = Array.from({ length: (COLS * TILE) / BAND }, (_, i) => [(i % COLS) * SPAN, Math.floor(i / COLS) * BAND])

export const createPass = (pass: Pass) => {
        const material = new NodeMaterial()
        if (!pass.output) material.fragmentNode = pass.color
        if (pass.output) material.colorNode = pass.color
        if (pass.output) material.outputNode = pass.output
        return material
}

export const createPace = (renderer: WebGPURenderer) => {
        const cell = new RenderTarget(SPAN, BAND, { count: 2, type: HalfFloatType, depthBuffer: false })
        const beat = new RenderTarget(1, 1, { depthBuffer: false })
        const blank = createPass({ color: vec4(0), output: null })
        const quad = createQuad(renderer)
        const spot = new Vector2()
        const from = uniform(new Vector2())
        const isFlip = (renderer.backend as any).isWebGLBackend === true
        let count = 1
        let floor = Infinity
        let flying = 0
        let isDead = false
        const draw = (material: NodeMaterial, target: RenderTarget) => {
                if (isDead) return
                quad.draw(material, target)
                renderer.setRenderTarget(null)
        }
        const warm = (list: [NodeMaterial, RenderTarget | null][]) => {
                const all = [[blank, beat], ...list] as [NodeMaterial, RenderTarget | null][]
                return Promise.all(all.map(([material, target]) => quad.warm(material, target || cell)))
        }
        const move = (material: NodeMaterial, target: RenderTarget) => {
                if (isDead) return
                draw(material, cell)
                spot.set(from.value.x, isFlip ? TILE - from.value.y - BAND : from.value.y)
                cell.textures.forEach((map, i) => renderer.copyTextureToTexture(map, target.textures[i], null, spot))
        }
        const tune = (ms: number) => {
                floor = Math.min(floor, ms)
                if (ms - floor < SPARE) count *= 2
                if (ms - floor > SPARE * 3) count = Math.max(count / 2, 1)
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
        const visit = (work: () => void, [x, y]: number[]) => {
                from.value.set(x, y)
                work()
        }
        const sweep = async (work: () => void, mark = () => {}) => {
                const acks: Promise<void>[] = []
                let next = 0
                while (next < BLOCKS.length && !isDead) {
                        await new Promise(requestAnimationFrame)
                        if (flying > 1 || isDead) continue
                        const batch = BLOCKS.slice(next, next + count)
                        batch.forEach((block) => visit(work, block))
                        acks.push(sync().then(mark))
                        next += batch.length
                }
                await Promise.all(acks)
        }
        const clean = () => {
                const temps = [cell, beat, blank]
                isDead = true
                temps.forEach((temp) => temp.dispose())
        }
        return { from, draw, move, sweep, warm, clean }
}
