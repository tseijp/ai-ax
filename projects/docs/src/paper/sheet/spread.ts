import { Fn, Loop, exp, mix, outputStruct, property, screenCoordinate, step, texture, vec2, vec3, vec4 } from 'three/tsl'
import { TEXEL, TILE } from '../const'
import { DEPTH } from '../micro'
import { REACH, SKIN, SPREAD } from './const'
import type { Texture } from 'three/webgpu'

const readSpread = (k: any) => exp(k.length().mul(-TEXEL / SPREAD)).mul(step(k.length(), REACH + 0.5))

export const spread = (top: any, maps: Texture[], total: Texture) => {
        const relief = property('vec4')
        const grain = property('vec4')
        const run = Fn(() => {
                const at = screenCoordinate.floor().add(vec2(0.5, top.add(0.5)))
                const sum = vec3(0).toVar()
                Loop(2 * REACH + 1, 2 * REACH + 3, ({ i, j }: any) => {
                        const k = vec2(i, j).sub(vec2(REACH, REACH + 1))
                        const tap = texture(maps[0], at.add(k).div(TILE)).level(0)
                        const lift = readSpread(k.sub(vec2(0, 1))).sub(readSpread(k.add(vec2(0, 1)))).mul(0.5)
                        const here = readSpread(k)
                        sum.addAssign(vec3(tap.x.mul(lift), tap.y.mul(here), here))
                })
                const below = texture(maps[0], at.add(vec2(0, 1)).div(TILE)).level(0).x
                const above = texture(maps[0], at.sub(vec2(0, 1)).div(TILE)).level(0).x
                const slope = mix(sum.x.div(sum.z), below.sub(above).mul(0.5), SKIN).mul(DEPTH / TEXEL)
                const mass = sum.y.div(sum.z).div(texture(total, vec2(0.5)).level(0).y)
                const axis = texture(maps[1], at.div(TILE)).level(0)
                relief.assign(texture(maps[0], at.div(TILE)).level(0))
                grain.assign(vec4(axis.xy, slope, mass))
                return relief
        })
        return { color: run(), output: outputStruct(relief, grain) }
}
