import { array, vec4, vertexIndex } from 'three/tsl'
import { QuadMesh } from 'three/webgpu'
import type { NodeMaterial, RenderTarget, WebGPURenderer } from 'three/webgpu'

const FULL = vec4(array([-1, -1, 3]).element(vertexIndex), array([3, -1, -1]).element(vertexIndex), 0, 1)

const chains = new WeakMap<WebGPURenderer, Promise<unknown>>()

export const createQuad = (renderer: WebGPURenderer) => {
        const mesh = new QuadMesh()
        const use = (material: NodeMaterial, target: RenderTarget | null) => {
                material.vertexNode = FULL
                mesh.material = material
                renderer.setRenderTarget(target)
        }
        const rest = () => (renderer as any)._animation.stop()
        const draw = (material: NodeMaterial, target: RenderTarget | null = null) => {
                use(material, target)
                renderer.render(mesh, mesh.camera)
                rest()
        }
        const compile = (material: NodeMaterial, target: RenderTarget | null) => {
                const depth = renderer.depth
                use(material, target)
                renderer.depth = target ? target.depthBuffer : depth
                const done = renderer.compileAsync(mesh, mesh.camera)
                renderer.depth = depth
                renderer.setRenderTarget(null)
                return done
        }
        const warm = (material: NodeMaterial, target: RenderTarget | null = null) => {
                const run = () => compile(material, target)
                const next = (chains.get(renderer) || Promise.resolve()).then(run, run)
                chains.set(renderer, next)
                return next
        }
        return { draw, warm }
}
