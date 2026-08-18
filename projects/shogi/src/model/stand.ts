import { BoxGeometry } from 'three/webgpu'
import { STAND_SIZE, STAND_TOP } from '../const'
import { createGeometry, mergeGeometries } from './merge'
import type { BufferGeometry } from 'three/webgpu'

const PLATE_T = 0.018
const LEG_W = 0.01
const APRON_H = 0.016
const APRON_T = 0.006
const RAIL_H = 0.012
const RAIL_T = 0.008
const RAIL_Y = 0.06
const CHAMFER = 0.0015

const plateGeometry = () => {
        const h = STAND_SIZE / 2
        const i = h - CHAMFER
        const yTop = STAND_TOP
        const yRim = STAND_TOP - CHAMFER
        const yBot = STAND_TOP - PLATE_T
        const position: number[] = []
        const uv: number[] = []
        const tri = (a: number[], b: number[], c: number[]) => {
                position.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
                for (const q of [a, b, c]) uv.push(q[0] / STAND_SIZE + 0.5, q[2] / STAND_SIZE + 0.5)
        }
        const quad = (p: number[][]) => {
                tri(p[0], p[1], p[2])
                tri(p[0], p[2], p[3])
        }
        quad([
                [-i, yTop, -i],
                [-i, yTop, i],
                [i, yTop, i],
                [i, yTop, -i],
        ])
        const full = [
                [h, h],
                [-h, h],
                [-h, -h],
                [h, -h],
        ]
        const inset = [
                [i, i],
                [-i, i],
                [-i, -i],
                [i, -i],
        ]
        const norm = (a: number[], b: number[]) => {
                const l = Math.hypot(b[0] - a[0], b[1] - a[1])
                return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]
        }
        for (let k = 0; k < 4; k++) {
                const k1 = (k + 1) % 4
                const k2 = (k + 2) % 4
                const n1 = norm(full[k], full[k1])
                const n2 = norm(full[k1], full[k2])
                const [ax, az] = inset[k]
                const [bx, bz] = inset[k1]
                quad([
                        [ax, yTop, az],
                        [bx, yTop, bz],
                        [bx + n1[0] * CHAMFER, yRim, bz + n1[1] * CHAMFER],
                        [ax + n1[0] * CHAMFER, yRim, az + n1[1] * CHAMFER],
                ])
                const apex = [bx, yTop, bz]
                const outEnd = [bx + n1[0] * CHAMFER, yRim, bz + n1[1] * CHAMFER]
                const crim = [full[k1][0], yRim, full[k1][1]]
                const outNext = [bx + n2[0] * CHAMFER, yRim, bz + n2[1] * CHAMFER]
                tri(apex, outNext, crim)
                tri(apex, crim, outEnd)
                quad([
                        [full[k][0], yRim, full[k][1]],
                        [full[k1][0], yRim, full[k1][1]],
                        [full[k1][0], yBot, full[k1][1]],
                        [full[k][0], yBot, full[k][1]],
                ])
        }
        quad([
                [-h, yBot, -h],
                [h, yBot, -h],
                [h, yBot, h],
                [-h, yBot, h],
        ])
        return createGeometry(position, uv)
}

export const standGeometry = () => {
        const parts: BufferGeometry[] = []
        const add = (w: number, h: number, d: number, x: number, y: number, z: number) => {
                const box = new BoxGeometry(w, h, d)
                box.translate(x, y, z)
                parts.push(box)
        }
        const off = STAND_SIZE / 2 - 0.012
        const legH = STAND_TOP - PLATE_T
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(LEG_W, legH, LEG_W, sx * off, legH / 2, sz * off)
        const apronY = legH - APRON_H / 2
        const span = off * 2 - LEG_W
        for (const s of [-1, 1]) {
                add(span, APRON_H, APRON_T, 0, apronY, s * off)
                add(APRON_T, APRON_H, span, s * off, apronY, 0)
                add(span, RAIL_H, RAIL_T, 0, RAIL_Y, s * off)
                add(RAIL_T, RAIL_H, span, s * off, RAIL_Y, 0)
        }
        parts.push(plateGeometry())
        return mergeGeometries(parts)
}
