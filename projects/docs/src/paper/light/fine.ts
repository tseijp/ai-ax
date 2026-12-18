import { Fn, dFdx, dFdy, exp, mix, outputStruct, property, screenCoordinate, texture, uniform, vec2, vec4 } from 'three/tsl'
import { HalfFloatType, NodeMaterial, RenderTarget, UnsignedByteType, Vector2 } from 'three/webgpu'
import { MICRON, TEXEL, TILE } from '../const'
import { axis, field } from '../micro'
import { createQuad } from '../quad'
import { CALIPER, SKIN, SPREAD } from '../sheet/const'
import { shift, shrink } from '../stage/lens'
import { body, well } from './body'
import { COARSE, FIBRE, LIFT, PROBE, SETTLE, SPARE } from './const'
import type { Shared, Sheet } from '../types'
import type { Fine, Read } from './types'

const PERIOD = TILE * TEXEL

const createTarget = () => {
        const target = new RenderTarget(1, 1, { count: 2, type: HalfFloatType, depthBuffer: false })
        target.textures[1].type = UnsignedByteType
        return target
}

export const createFine = (shared: Shared, sheet: Sheet, slope: any, read: Read): Fine => {
        const { renderer } = shared
        const base = uniform(new Vector2())
        const rest = uniform(new Vector2())
        const span = uniform(new Vector2(1, 1))
        const pitch = uniform(1)
        const step = uniform(1)
        const fade = uniform(0)
        const skin = uniform(0)
        const targets = [createTarget(), createTarget()]
        const map = texture(targets[1].textures[0], screenCoordinate.div(span))
        const bed = texture(targets[1].textures[1], screenCoordinate.div(span))
        const ground = { fibre: bed.xy.mul(2).sub(1), draw: bed.z }
        const tone = property('vec4')
        const soil = property('vec4')
        const material = new NodeMaterial()
        const quad = createQuad(renderer)
        let price = 0
        let scale = 1
        let seen = ''
        let stamp = 0
        let timer = 0
        const paint = Fn(() => {
                const { grain, relief } = read(screenCoordinate.mul(step).add(shift))
                const cell = field(base, screenCoordinate.mul(pitch).add(rest), pitch).toVar()
                const sunk = cell.x
                        .sub(relief.x)
                        .min(0)
                        .mul(fade)
                        .mul(sheet.depth / CALIPER)
                        .toVar()
                const lift = vec2(dFdx(cell.x), dFdy(cell.x)).mul(sheet.depth).div(pitch).toVar()
                const lit = lift.y.mul(slope).add(1).max(0).div(lift.dot(lift).add(1).sqrt())
                const face = lit.mul(exp(sunk.mul(slope.abs()).mul(CALIPER / FIBRE)))
                const deep = grain.z.mul(slope).add(1).mul(well(grain.w, sunk)).mul(skin.oneMinus())
                const hold = mix(1, cell.y.div(relief.y.max(0.05)), fade)
                const fibre = mix(axis(grain.xy), axis(cell.zw), fade)
                const draw = mix(relief.z, cell.x.sub(relief.x).mul(LIFT).add(0.5).saturate(), fade)
                tone.assign(vec4(body(grain.w).mul(deep.add(face.mul(skin))), hold))
                soil.assign(vec4(fibre.mul(0.5).add(0.5), draw, 1))
                return tone
        })
        const draw = (next: number) => {
                const { width, height, ratio } = shared.size
                const size = [Math.floor(width * ratio), Math.floor(height * ratio)]
                const micron = MICRON / ratio
                const from = [shift.value.x, shift.value.y + shared.scroll.value].map((at) => (at * micron) % PERIOD)
                const reach = (Math.sqrt((width * height) / Math.PI) * MICRON * shrink.value) / SPREAD
                const kept = 1 - (1 + reach) * Math.exp(-reach)
                const target = targets[next > 1 ? 0 : 1]
                target.setSize(Math.ceil(size[0] / next), Math.ceil(size[1] / next))
                base.value.set(Math.round(from[0]), Math.round(from[1]))
                rest.value.set(from[0] - base.value.x, from[1] - base.value.y)
                step.value = shrink.value * next
                pitch.value = micron * step.value
                fade.value = 1 - shrink.value * shrink.value
                skin.value = (fade.value * SKIN) / (SKIN + (1 - SKIN) * kept)
                quad.draw(material, target)
                renderer.setRenderTarget(null)
                span.value.set(target.width * next, target.height * next)
                map.value = target.textures[0]
                bed.value = target.textures[1]
                scale = next
        }
        const grade = () => {
                const { width, height, ratio } = shared.size
                const cost = price * width * height * ratio * ratio
                return price ? Math.min(COARSE, Math.max(1, Math.ceil(Math.sqrt(cost / SPARE)))) : 2
        }
        const update = () => {
                const now = shared.time.value
                const view = [shrink.value, shift.value.x, shift.value.y, shared.scroll.value, shared.size.width, shared.size.height].join()
                const isMoved = view !== seen
                const isDue = !isMoved && scale > 1 && now - stamp >= SETTLE
                seen = view
                if (isMoved) stamp = now
                if (isMoved) draw(grade())
                if (isDue) draw(1)
                clearTimeout(timer)
                if (scale > 1) timer = setTimeout(shared.wake, SETTLE * 1000) as unknown as number
        }
        const time = () => {
                const start = performance.now()
                return renderer.readRenderTargetPixelsAsync(targets[1], 0, 0, 1, 1).then(() => performance.now() - start)
        }
        const probe = () => {
                const kept = shrink.value
                shrink.value = 1 / PROBE
                draw(1)
                shrink.value = kept
                seen = ''
        }
        const tune = async () => {
                probe()
                await time()
                const idle = await time()
                probe()
                const busy = await time()
                price = Math.max(busy - idle, 1e-9) / (targets[1].width * targets[1].height)
        }
        const warm = () => quad.warm(material, targets[1]).then(tune)
        const clean = () => {
                clearTimeout(timer)
                targets.forEach((target) => target.dispose())
                material.dispose()
        }
        material.colorNode = paint()
        material.outputNode = outputStruct(tone, soil)
        return { map, ground, update, warm, clean }
}
