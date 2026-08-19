import { BOARD_W, BOARD_D, BOARD_H } from '../const'
import { createGeometry } from './merge'

const CHAMFER = 0.003
const BEVEL = 0.004
const LIFT = 0.02
const SEG = 9

export const boardGeometry = () => {
        const hw = BOARD_W / 2
        const hd = BOARD_D / 2
        const iw = hw - CHAMFER
        const idp = hd - CHAMFER
        const rimY = BOARD_H - CHAMFER
        const position: number[] = []
        const uv: number[] = []
        const top = (x: number, z: number) => [x / BOARD_W + 0.5, z / BOARD_D + 0.5]
        const tri = (a: number[], b: number[], c: number[], ua: number[], ub: number[], uc: number[]) => {
                position.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
                uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1])
        }
        const quad = (p: number[][], u: number[][]) => {
                tri(p[0], p[1], p[2], u[0], u[1], u[2])
                tri(p[0], p[2], p[3], u[0], u[2], u[3])
        }
        const topQuad = (p: number[][]) =>
                quad(
                        p,
                        p.map((q) => top(q[0], q[2])),
                )
        const topTri = (a: number[], b: number[], c: number[]) => tri(a, b, c, top(a[0], a[2]), top(b[0], b[2]), top(c[0], c[2]))
        for (let i = 0; i < SEG; i++)
                for (let j = 0; j < SEG; j++) {
                        const x0 = -iw + (2 * iw * i) / SEG
                        const x1 = -iw + (2 * iw * (i + 1)) / SEG
                        const z0 = -idp + (2 * idp * j) / SEG
                        const z1 = -idp + (2 * idp * (j + 1)) / SEG
                        topQuad([
                                [x0, BOARD_H, z0],
                                [x0, BOARD_H, z1],
                                [x1, BOARD_H, z1],
                                [x1, BOARD_H, z0],
                        ])
                }
        const full = [
                [hw, hd],
                [-hw, hd],
                [-hw, -hd],
                [hw, -hd],
        ]
        const inset = [
                [iw, idp],
                [-iw, idp],
                [-iw, -idp],
                [iw, -idp],
        ]
        const octA: number[][] = []
        const octB: number[][] = []
        for (let k = 0; k < 4; k++) {
                const k1 = (k + 1) % 4
                const dx = full[k1][0] - full[k][0]
                const dz = full[k1][1] - full[k][1]
                const l = Math.hypot(dx, dz)
                octA.push([full[k][0] + (dx / l) * BEVEL, full[k][1] + (dz / l) * BEVEL])
                octB.push([full[k1][0] - (dx / l) * BEVEL, full[k1][1] - (dz / l) * BEVEL])
        }
        const wall = (a: number[], b: number[]) =>
                quad(
                        [
                                [a[0], rimY, a[1]],
                                [b[0], rimY, b[1]],
                                [b[0], LIFT, b[1]],
                                [a[0], LIFT, a[1]],
                        ],
                        [
                                [0, 1],
                                [1, 1],
                                [1, 0],
                                [0, 0],
                        ],
                )
        for (let k = 0; k < 4; k++) {
                const k1 = (k + 1) % 4
                topQuad([
                        [inset[k][0], BOARD_H, inset[k][1]],
                        [inset[k1][0], BOARD_H, inset[k1][1]],
                        [octB[k][0], rimY, octB[k][1]],
                        [octA[k][0], rimY, octA[k][1]],
                ])
                topTri([inset[k1][0], BOARD_H, inset[k1][1]], [octA[k1][0], rimY, octA[k1][1]], [octB[k][0], rimY, octB[k][1]])
                wall(octA[k], octB[k])
                wall(octB[k], octA[k1])
        }
        const low = [
                [-hw, LIFT, -hd],
                [hw, LIFT, -hd],
                [hw, LIFT, hd],
                [-hw, LIFT, hd],
        ]
        quad(low, [
                [0.01, 0.01],
                [0.01, 0.01],
                [0.01, 0.01],
                [0.01, 0.01],
        ])
        return createGeometry(position, uv)
}
