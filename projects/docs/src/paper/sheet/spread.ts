import { Fn, outputStruct, property, screenCoordinate, texture, vec2, vec4 } from 'three/tsl'
import { TEXEL, TILE } from '../const'
import { DEPTH } from '../micro'
import { CALIPER, REACH, SKIN, SPREAD } from './const'
import type { Texture } from 'three/webgpu'

const weigh = (x: number, y: number) => {
        const far = Math.hypot(x, y)
        return far <= REACH + 0.5 ? Math.exp((-far * TEXEL) / SPREAD) : 0
}

const GRID = Array.from({ length: (2 * REACH + 1) * (2 * REACH + 3) }, (_, n) => [(n % (2 * REACH + 1)) - REACH, Math.floor(n / (2 * REACH + 1)) - REACH - 1])

const TAPS = GRID.map(([x, y]) => [x, y, (weigh(x, y - 1) - weigh(x, y + 1)) / 2, weigh(x, y)]).filter(([, , lift, here]) => lift !== 0 || here !== 0)

const TOTAL = TAPS.reduce((sum, tap) => sum + tap[3], 0)

export const spread = (from: any, maps: Texture[], total: Texture) => {
        const relief = property('vec4')
        const grain = property('vec4')
        const run = Fn(() => {
                const at = screenCoordinate.floor().add(from).add(0.5)
                const read = (x: number, y: number) => texture(maps[0], at.add(vec2(x, y)).div(TILE)).level(0)
                const sum = TAPS.reduce((all: any, [x, y, lift, here]) => all.add(vec2(lift, here).mul(read(x, y).x)), vec2(0))
                const deep = sum.x.mul((1 - SKIN) / TOTAL)
                const slope = read(0, 1)
                        .x.sub(read(0, -1).x)
                        .mul(SKIN / 2)
                        .add(deep)
                        .mul(DEPTH / TEXEL)
                const mass = sum.y
                        .div(TOTAL)
                        .sub(texture(total, vec2(0.5)).level(0).x)
                        .mul(DEPTH / CALIPER)
                        .add(1)
                const axis = texture(maps[1], at.div(TILE)).level(0)
                relief.assign(read(0, 0))
                grain.assign(vec4(axis.xy, slope, mass))
                return relief
        })
        return { color: run(), output: outputStruct(relief, grain) }
}
