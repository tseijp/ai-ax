import { Fn, Loop, int, outputStruct, property, screenCoordinate, texture, vec2, vec4 } from 'three/tsl'
import { TEXEL } from '../const'
import { BAND, PORE, SPAN } from './const'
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

export const fold = (shot: Texture, sub: any) => {
        const rate = sub.mul(0.5 / TEXEL)
        const size = vec2(SPAN, BAND).mul(sub)
        const relief = property('vec4')
        const grain = property('vec4')
        const run = Fn(() => {
                const base = screenCoordinate.floor().mul(sub).add(0.5)
                const read = (at: any) => texture(shot, at.div(size)).level(0).toVar()
                const sum = vec4(0).toVar()
                const axis = vec2(0).toVar()
                Loop(int(sub.div(2)), int(sub.div(2)), ({ i, j }: any) => {
                        const at = base.add(vec2(i, j).mul(2))
                        const [a, b, c, d] = QUAD.map(([x, y]) => read(at.add(vec2(x, y))))
                        const all = a.add(b).add(c).add(d)
                        const edge = vec2(b.y.add(d.y).sub(a.y).sub(c.y), c.y.add(d.y).sub(a.y).sub(b.y)).mul(rate)
                        const square = a.x.mul(a.x).add(b.x.mul(b.x)).add(c.x.mul(c.x)).add(d.x.mul(d.x))
                        sum.addAssign(vec4(all.x, square, all.y, edge.length().mul(4)))
                        axis.addAssign(all.zw)
                })
                const mean = sum.div(sub.mul(sub))
                const rough = mean.y.sub(mean.x.mul(mean.x)).max(0).sqrt()
                relief.assign(vec4(mean.x, mean.z, readAbsorb(mean.z, mean.w), rough))
                grain.assign(vec4(axis.div(sub.mul(sub)), 0, 0))
                return relief
        })
        return { color: run(), output: outputStruct(relief, grain) }
}
