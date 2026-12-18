import { step, texture, vec2, vec4 } from 'three/tsl'
import { NodeMaterial, RenderTarget } from 'three/webgpu'
import { createQuad } from '../quad'
import type { Shared, Sheet } from '../types'

export const createProof = (shared: Shared, sheet: Sheet, color: any) => {
        const { renderer } = shared
        const target = new RenderTarget(1, 1, { depthBuffer: false })
        const material = new NodeMaterial()
        const quad = createQuad(renderer)
        const free = () => {
                target.dispose()
                material.dispose()
        }
        const read = (data: any) => {
                free()
                return data[3] > 127
        }
        const fail = () => {
                free()
                return false
        }
        const warm = () => quad.warm(material, target)
        const check = () => {
                quad.draw(material, target)
                renderer.setRenderTarget(null)
                return renderer.readRenderTargetPixelsAsync(target, 0, 0, 1, 1).then(read, fail)
        }
        material.fragmentNode = vec4(color.rgb, step(1e-4, texture(sheet.grain, vec2(0.5)).level(0).w))
        return { warm, check, free }
}
