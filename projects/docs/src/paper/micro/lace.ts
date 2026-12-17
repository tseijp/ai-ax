import { If, clamp, dot, float, max, min, normalize, uint, vec2 } from 'three/tsl'
import { UNIT } from './const'
import { byte, hash, remix } from './hash'
import { split } from './warp'
import type { Site } from './types'

const AROUND = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [dx, dy]))

export const cells = (site: Site, size: number, salt: number) => {
        const a = split(site.x, site.fx, size)
        const b = split(site.y, site.fy, size)
        const [near, next] = [vec2(9, 9).toVar(), vec2(9, 9).toVar()]
        const [d1, d2] = [float(99).toVar(), float(99).toVar()]
        const [id1, id2] = [uint(0).toVar(), uint(0).toVar()]
        const visit = ([dx, dy]: number[]) => {
                const ci = dx < 0 ? a.last : dx > 0 ? a.next : a.cell
                const cj = dy < 0 ? b.last : dy > 0 ? b.next : b.cell
                const h = hash(ci, cj, salt)
                const point = vec2(byte(h, 0).add(dx).sub(a.rest), byte(h, 1).add(dy).sub(b.rest)).toVar()
                const d = dot(point, point).toVar()
                const first = () => {
                        d2.assign(d1)
                        next.assign(near)
                        id2.assign(id1)
                        d1.assign(d)
                        near.assign(point)
                        id1.assign(h)
                }
                const second = () => {
                        d2.assign(d)
                        next.assign(point)
                        id2.assign(h)
                }
                If(d.lessThan(d1), first).ElseIf(d.lessThan(d2), second)
        }
        AROUND.forEach(visit)
        const edge = dot(near.add(next).mul(0.5), normalize(next.sub(near))).mul(size / UNIT).toVar()
        return { edge, tone: byte(remix(id1), 2).toVar(), link: byte(remix(id1.bitXor(id2)), 1).toVar() }
}

export const thread = (edge: any, half: any, lod: any) => clamp(min(edge.add(lod.mul(0.5)), half).sub(max(edge.sub(lod.mul(0.5)), half.negate())).div(lod), 0, 1)
