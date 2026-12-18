import { HalfFloatType, NodeMaterial, RenderTarget, Vector2, Vector4 } from 'three/webgpu'
import { texture, uniform, uniformArray } from 'three/tsl'
import { MICRON } from '../const'
import { createQuad } from '../quad'
import { COURANT, DIFFUSION, FRAME, GRID, JOINTS, SORB, SPAN } from './const'
import { createDarcy } from './darcy'
import type { Shared, Sheet } from '../types'
import type { Flow, Gear } from './types'

const createGear = (target: RenderTarget): Gear => ({
        state: texture(target.texture),
        cells: uniform(new Vector2(1, 1)),
        pitch: uniform(GRID),
        micron: uniform(GRID * MICRON),
        tile: uniform(1),
        origin: uniform(0),
        slip: uniform(0),
        rows: uniform(0),
        rate: uniform(0),
        keep: uniform(1),
        live: uniform(1),
        lines: uniformArray(Array.from({ length: JOINTS }, () => new Vector4())),
        doses: uniformArray(Array.from({ length: JOINTS }, () => 0)),
})

const merge = (queue: number[][]) => {
        const size = Math.max(1, Math.ceil(queue.length / JOINTS))
        return Array.from({ length: JOINTS }, (_, i) => {
                const group = queue.slice(i * size, (i + 1) * size)
                if (group.length === 0) return [0, 0, 0, 0, 0]
                const [ax, ay] = group[0]
                const [, , bx, by] = group[group.length - 1]
                return [ax, ay, bx, by, Math.max(...group.map((line) => line[4]))]
        })
}

export const createFlow = (shared: Shared, sheet: Sheet): Flow => {
        const targets = [0, 1].map(() => new RenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false }))
        const gear = createGear(targets[0])
        const material = new NodeMaterial()
        const quad = createQuad(shared.renderer)
        const queue: number[][] = []
        let travel = 0
        let base = 0
        let wet = 0
        let side = 0
        const render = () => {
                const { renderer } = shared
                const last = renderer.getRenderTarget()
                side = 1 - side
                quad.draw(material, targets[side])
                renderer.setRenderTarget(last)
                gear.state.value = targets[side].texture
        }
        const load = () => {
                const pitch = gear.pitch.value
                merge(queue).forEach(([ax, ay, bx, by, dose], i) => {
                        gear.lines.array[i].set(ax / pitch, (ay - base) / pitch, bx / pitch, (by - base) / pitch)
                        gear.doses.array[i] = dose
                })
                queue.length = 0
        }
        const step = (dt: number) => {
                const isIdle = wet <= 0 && queue.length === 0
                if (isIdle) return false
                const time = Math.min(dt, FRAME)
                const rows = Math.trunc((travel - base) / gear.pitch.value)
                base += rows * gear.pitch.value
                gear.rows.value = rows
                gear.slip.value = travel - base
                gear.origin.value = shared.scroll.value - gear.slip.value
                gear.rate.value = Math.min(COURANT, (DIFFUSION * time) / (gear.micron.value * gear.micron.value))
                gear.keep.value = Math.exp(-time / SORB)
                load()
                render()
                gear.live.value = 1
                wet -= time
                return wet > 0
        }
        const lay = (ax: number, ay: number, bx: number, by: number, dose: number) => {
                queue.push([ax, ay, bx, by, dose])
                wet = SPAN
                shared.wake()
        }
        const shift = (dy: number) => {
                travel += dy
                gear.slip.value = travel - base
        }
        const reset = () => {
                const { width, height, ratio } = shared.size
                const cols = Math.ceil((width * ratio) / GRID) + 1
                const rows = Math.ceil((height * ratio) / GRID) + 1
                targets.forEach((target) => target.setSize(cols, rows))
                gear.cells.value.set(cols, rows)
                gear.micron.value = (GRID * MICRON) / ratio
                gear.tile.value = sheet.tile
                gear.live.value = 0
                gear.slip.value = 0
                queue.length = 0
                travel = base = wet = 0
        }
        const clean = () => {
                targets.forEach((target) => target.dispose())
                material.dispose()
        }
        material.fragmentNode = createDarcy(sheet, gear)
        reset()
        quad.warm(material, targets[0]).then(null, () => {})
        return { gear, frame: () => travel, lay, step, shift, reset, clean }
}
