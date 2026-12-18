import { exp, vec3, vec4 } from 'three/tsl'
import { NodeMaterial, QuadMesh } from 'three/webgpu'
import { createLight } from '../light'
import { encode } from '../light/tone'
import { prove } from './proof'
import type { Layer, Shared, Sheet } from '../types'
import type { Blend } from './types'

export const createBlend = (shared: Shared, sheet: Sheet, ink: Layer, print: Layer): Blend => {
        const light = createLight(shared, sheet)
        const dye = ink.map.add(print.map)
        const color = encode(light.color.mul(exp(dye.rgb.negate())).add(light.sheen(dye.a.saturate())))
        const material = new NodeMaterial()
        const quad = new QuadMesh(material)
        let close = null as NodeMaterial | null
        let isBuilt = false
        const mark = () => {
                isBuilt = true
                shared.wake()
        }
        const open = () => {
                const near = light.near()
                const next = new NodeMaterial()
                const stain = ink.map.add(print.map.mul(vec4(vec3(near.hold), 1)))
                const mesh = new QuadMesh(next)
                next.fragmentNode = encode(near.color.mul(exp(stain.rgb.negate())).add(light.sheen(stain.a.saturate())))
                shared.renderer.setRenderTarget(null)
                shared.renderer.compileAsync(mesh, mesh.camera).then(mark, mark)
                return next
        }
        const render = (isClose: boolean) => {
                if (isClose) close ||= open()
                light.update()
                quad.material = isClose && isBuilt && close ? close : material
                shared.renderer.setRenderTarget(null)
                quad.render(shared.renderer)
        }
        const check = () => {
                light.update()
                return prove(shared, sheet, color)
        }
        const clean = () => {
                material.dispose()
                if (close) close.dispose()
        }
        material.fragmentNode = color
        return { render, prove: check, clean }
}
