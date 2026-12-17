import { exp } from 'three/tsl'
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
        const render = () => {
                light.update()
                shared.renderer.setRenderTarget(null)
                quad.render(shared.renderer)
        }
        const check = () => {
                light.update()
                return prove(shared, sheet, color)
        }
        const clean = () => material.dispose()
        material.fragmentNode = color
        return { render, prove: check, clean }
}
