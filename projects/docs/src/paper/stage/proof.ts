import { step, texture, vec2, vec4 } from 'three/tsl'
import { NodeMaterial, QuadMesh, RenderTarget } from 'three/webgpu'
import type { Shared, Sheet } from '../types'

export const prove = (shared: Shared, sheet: Sheet, color: any) => {
        const { renderer } = shared
        const target = new RenderTarget(1, 1, { depthBuffer: false })
        const material = new NodeMaterial()
        const quad = new QuadMesh(material)
        const free = () => {
                target.dispose()
                material.dispose()
        }
        const check = (data: any) => {
                free()
                return data[3] > 127
        }
        material.fragmentNode = vec4(color.rgb, step(1e-4, texture(sheet.grain, vec2(0.5)).level(0).w))
        renderer.setRenderTarget(target)
        quad.render(renderer)
        renderer.setRenderTarget(null)
        return renderer.readRenderTargetPixelsAsync(target, 0, 0, 1, 1).then(check, () => false)
}
