import { BOARD_W, BOARD_D, BOARD_H } from '../const'
import { createGeometry } from './merge'

const CHAMFER = 0.003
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
                topQuad([
                        [ax, BOARD_H, az],
                        [bx, BOARD_H, bz],
                        [bx + n1[0] * CHAMFER, rimY, bz + n1[1] * CHAMFER],
                        [ax + n1[0] * CHAMFER, rimY, az + n1[1] * CHAMFER],
                ])
                const apex = [bx, BOARD_H, bz]
                const outEnd = [bx + n1[0] * CHAMFER, rimY, bz + n1[1] * CHAMFER]
                const crim = [full[k1][0], rimY, full[k1][1]]
                const outNext = [bx + n2[0] * CHAMFER, rimY, bz + n2[1] * CHAMFER]
                tri(apex, outNext, crim, top(apex[0], apex[2]), top(outNext[0], outNext[2]), top(crim[0], crim[2]))
                tri(apex, crim, outEnd, top(apex[0], apex[2]), top(crim[0], crim[2]), top(outEnd[0], outEnd[2]))
                quad(
                        [
                                [full[k][0], rimY, full[k][1]],
                                [full[k1][0], rimY, full[k1][1]],
                                [full[k1][0], LIFT, full[k1][1]],
                                [full[k][0], LIFT, full[k][1]],
                        ],
                        [
                                [0, 1],
                                [1, 1],
                                [1, 0],
                                [0, 0],
                        ],
                )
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
