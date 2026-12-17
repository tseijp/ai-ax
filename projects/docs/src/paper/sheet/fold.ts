import { Fn, Loop, int, outputStruct, property, screenCoordinate, vec2, vec4 } from 'three/tsl'
import { TEXEL } from '../const'
import { DEPTH, micro } from '../micro'
import { PORE } from './const'

const readAbsorb = (solid: any, edge: any) => {
        const open = solid.oneMinus()
        const pore = open.mul(2).div(edge.max(1e-6)).min(PORE)
        return open.mul(pore.div(PORE).sqrt())
}

export const fold = (top: any, sub: any) => {
        const gap = sub.reciprocal().mul(TEXEL)
        const half = int(sub.div(2))
        const relief = property('vec4')
        const grain = property('vec4')
        const run = Fn(() => {
                const base = screenCoordinate.floor().add(vec2(0, top)).mul(TEXEL)
                const sum = vec4(0).toVar()
                const axis = vec4(0).toVar()
                Loop(half, half, ({ i, j }: any) => {
                        const at = base.add(vec2(i, j).mul(2).add(0.5).mul(gap))
                        const a = micro(at, gap).toVar()
                        const b = micro(at.add(vec2(gap, 0)), gap).toVar()
                        const c = micro(at.add(vec2(0, gap)), gap).toVar()
                        const d = micro(at.add(vec2(gap, gap)), gap).toVar()
                        const all = a.add(b).add(c).add(d)
                        const dx = b.add(d).sub(a).sub(c).xy.div(gap.mul(2))
                        const dy = c.add(d).sub(a).sub(b).xy.div(gap.mul(2))
                        const square = a.x.mul(a.x).add(b.x.mul(b.x)).add(c.x.mul(c.x)).add(d.x.mul(d.x))
                        const edge = vec2(dx.y, dy.y).length().mul(4)
                        const tilt = vec2(dx.x, dy.x).mul(DEPTH).lengthSq().mul(4)
                        sum.addAssign(vec4(all.x, square, all.y, edge))
                        axis.addAssign(vec4(all.zw, tilt, 0))
                })
                const mean = sum.div(sub.mul(sub))
                const rough = mean.y.sub(mean.x.mul(mean.x)).max(0).sqrt()
                relief.assign(vec4(mean.x, mean.z, readAbsorb(mean.z, mean.w), rough))
                grain.assign(axis.div(sub.mul(sub)))
                return relief
        })
        return { color: run(), output: outputStruct(relief, grain) }
}
