import { Fn, Loop, outputStruct, property, screenCoordinate, texture, vec2, vec4 } from 'three/tsl'
import { TEXEL } from '../const'
import { BAND, PORE, SPAN, SUB } from './const'
import type { Texture } from 'three/webgpu'

const QUAD = [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
]

const readAbsorb = (solid: any, edge: any) => {
        const open = solid.oneMinus()
        const pore = open.mul(2).div(edge.max(1e-6)).min(PORE)
        return open.mul(pore.div(PORE).sqrt())
}

const RATE = (SUB * 0.5) / TEXEL

const SIZE = [SPAN * SUB, BAND * SUB]

export const fold = (shot: Texture) => {
        const relief = property('vec4')
        const grain = property('vec4')
        const run = Fn(() => {
                const base = screenCoordinate.floor().mul(SUB).add(0.5)
                const read = (at: any) =>
                        texture(shot, at.div(vec2(...SIZE)))
                                .level(0)
                                .toVar()
                const sum = vec4(0).toVar()
                const axis = vec2(0).toVar()
                Loop(SUB / 2, SUB / 2, ({ i, j }: any) => {
                        const at = base.add(vec2(i, j).mul(2))
                        const [a, b, c, d] = QUAD.map(([x, y]) => read(at.add(vec2(x, y))))
                        const all = a.add(b).add(c).add(d)
                        const edge = vec2(b.y.add(d.y).sub(a.y).sub(c.y), c.y.add(d.y).sub(a.y).sub(b.y)).mul(RATE)
                        const square = a.x.mul(a.x).add(b.x.mul(b.x)).add(c.x.mul(c.x)).add(d.x.mul(d.x))
                        sum.addAssign(vec4(all.x, square, all.y, edge.length().mul(4)))
                        axis.addAssign(all.zw)
                })
                const mean = sum.div(SUB * SUB)
                const rough = mean.y.sub(mean.x.mul(mean.x)).max(0).sqrt()
                relief.assign(vec4(mean.x, mean.z, readAbsorb(mean.z, mean.w), rough))
                grain.assign(vec4(axis.div(SUB * SUB), 0, 0))
                return relief
        })
        return { color: run(), output: outputStruct(relief, grain) }
}
