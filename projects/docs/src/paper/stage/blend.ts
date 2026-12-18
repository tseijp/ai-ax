import { exp, vec3, vec4 } from 'three/tsl'
import { NodeMaterial } from 'three/webgpu'
import { createLight } from '../light'
import { encode } from '../light/tone'
import { createQuad } from '../quad'
import { createProof } from './proof'
import type { Layer, Shared, Sheet } from '../types'
import type { Blend } from './types'

export const createBlend = (shared: Shared, sheet: Sheet, ink: Layer, print: Layer): Blend => {
        const light = createLight(shared, sheet)
        const { fine } = light
        const tint = (base: any, dye: any) => encode(base.mul(exp(dye.rgb.negate())).add(light.sheen(dye.a.saturate())))
        const color = tint(light.color, ink.map.add(print.map))
        const material = new NodeMaterial()
        const close = new NodeMaterial()
        const quad = createQuad(shared.renderer)
        const proof = createProof(shared, sheet, color)
        let primed = null as Promise<void> | null
        let isBuilt = false
        let isProved = false
        const mark = () => {
                isBuilt = true
                shared.wake()
        }
        const prime = () =>
                (primed ||= fine
                        .warm()
                        .then(() => quad.warm(close))
                        .then(mark, mark))
        const warm = () => Promise.all([quad.warm(material), proof.warm()])
        const render = (isClose: boolean) => {
                const isNear = isClose && isBuilt
                if (isClose) prime()
                light.update(isNear)
                quad.draw(isNear ? close : material)
        }
        const check = () => {
                isProved = true
                light.update(false)
                return proof.check()
        }
        const clean = () => {
                if (!isProved) proof.free()
                fine.clean()
                material.dispose()
                close.dispose()
        }
        material.fragmentNode = color
        close.fragmentNode = tint(fine.map.rgb, ink.near(fine.ground).add(print.near(fine.ground).mul(vec4(vec3(fine.map.a), 1))))
        return { render, warm, prime, prove: check, clean }
}
