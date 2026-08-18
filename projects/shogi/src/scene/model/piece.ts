import { PIECE_SIZES, PIECE_UV_H, PIECE_UV_W } from '../const'
import { createGeometry } from './merge'
import type { BufferGeometry } from 'three/webgpu'
import type { PieceType } from '../../game'
import type { PieceSize } from '../const'

const NX = 44
const NZ = 56
const RAD = Math.PI / 180
const COS81 = Math.cos(81 * RAD)
const SIN81 = Math.sin(81 * RAD)
const COS72 = Math.cos(72 * RAD)
const SIN72 = Math.sin(72 * RAD)
const COS153 = Math.cos(153 * RAD)

const slantOf = ({ w, h }: PieceSize) => (w * ((h / w) * COS81 - SIN81 / 2)) / COS153

export const headOf = (size: PieceSize) => (slantOf(size) * COS72) / size.h

const outlineOf = ({ w, h, t }: PieceSize) => {
        const a = slantOf({ w, h, t })
        const sx = a * SIN72
        const sz = a * COS72 - h / 2
        return [
                [0, -h / 2],
                [sx, sz],
                [w / 2, h / 2],
                [-w / 2, h / 2],
                [-sx, sz],
        ]
}

const insetOutline = (pts: number[][], e: number) =>
        pts.map((p, i) => {
                const a = pts[(i + pts.length - 1) % pts.length]
                const b = pts[(i + 1) % pts.length]
                const off = (p0: number[], p1: number[]) => {
                        const dx = p1[0] - p0[0]
                        const dz = p1[1] - p0[1]
                        const l = Math.hypot(dx, dz)
                        return [p0[0] - (dz / l) * e, p0[1] + (dx / l) * e, dx, dz]
                }
                const [x1, z1, dx1, dz1] = off(a, p)
                const [x2, z2, dx2, dz2] = off(p, b)
                const s = ((x2 - x1) * dz2 - (z2 - z1) * dx2) / (dx1 * dz2 - dz1 * dx2)
                return [x1 + s * dx1, z1 + s * dz1]
        })

const chainX = (i0: number[], i1: number[], i2: number[], z: number) => {
        if (z <= i1[1]) return i0[0] + ((i1[0] - i0[0]) * (z - i0[1])) / (i1[1] - i0[1])
        return i1[0] + ((i2[0] - i1[0]) * (z - i1[1])) / (i2[1] - i1[1])
}

const buildPiece = ({ w, h, t }: PieceSize) => {
        const e = t * 0.07
        const half = (z: number) => (t / 2) * (0.72 + (0.28 * (z + h / 2)) / h)
        const O = outlineOf({ w, h, t })
        const I = insetOutline(O, e)
        const rows: number[] = []
        for (let iz = 0; iz <= NZ; iz++) rows.push(I[0][1] + ((I[2][1] - I[0][1]) * iz) / NZ)
        let near = 1
        for (let iz = 2; iz < NZ; iz++) if (Math.abs(rows[iz] - I[1][1]) < Math.abs(rows[near] - I[1][1])) near = iz
        rows[near] = I[1][1]
        const position: number[] = []
        const normal: number[] = []
        const uv: number[] = []
        const index: number[] = []
        const face = (sign: number) => {
                const base = position.length / 3
                for (let iz = 0; iz <= NZ; iz++) {
                        const z = rows[iz]
                        const xr = Math.max(chainX(I[0], I[1], I[2], z), 0)
                        for (let ix = 0; ix <= NX; ix++) {
                                const x = -xr + (2 * xr * ix) / NX
                                position.push(x, sign * half(z), z)
                                normal.push(0, sign, 0)
                                const s = (PIECE_UV_W * x) / w
                                uv.push(sign > 0 ? 0.25 + s : 0.75 - s, 0.5 - (PIECE_UV_H * z) / h)
                        }
                }
                for (let iz = 0; iz < NZ; iz++)
                        for (let ix = 0; ix < NX; ix++) {
                                const a = base + iz * (NX + 1) + ix
                                const b = a + 1
                                const c = a + NX + 1
                                const d = c + 1
                                if (sign > 0) index.push(a, c, d)
                                if (sign > 0 && iz > 0) index.push(a, d, b)
                                if (sign < 0) index.push(a, d, c)
                                if (sign < 0 && iz > 0) index.push(a, b, d)
                        }
        }
        const quad = (p: number[][]) => {
                const base = position.length / 3
                const u = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]]
                const v = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]]
                const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
                const l = Math.hypot(n[0], n[1], n[2]) || 1
                for (const q of p) {
                        position.push(q[0], q[1], q[2])
                        normal.push(n[0] / l, n[1] / l, n[2] / l)
                        uv.push(0.01, 0.01)
                }
                index.push(base, base + 1, base + 2, base, base + 2, base + 3)
        }
        face(1)
        face(-1)
        for (let k = 0; k < 5; k++) {
                const k1 = (k + 1) % 5
                const [iax, iaz] = I[k]
                const [ibx, ibz] = I[k1]
                const [oax, oaz] = O[k]
                const [obx, obz] = O[k1]
                quad([
                        [iax, half(iaz), iaz],
                        [ibx, half(ibz), ibz],
                        [obx, half(obz) - e, obz],
                        [oax, half(oaz) - e, oaz],
                ])
                quad([
                        [oax, half(oaz) - e, oaz],
                        [obx, half(obz) - e, obz],
                        [obx, -half(obz) + e, obz],
                        [oax, -half(oaz) + e, oaz],
                ])
                quad([
                        [oax, -half(oaz) + e, oaz],
                        [obx, -half(obz) + e, obz],
                        [ibx, -half(ibz), ibz],
                        [iax, -half(iaz), iaz],
                ])
        }
        return createGeometry(position, uv, normal, index)
}

const cache = new Map<PieceType, BufferGeometry>()

export const pieceGeometry = (type: PieceType) => {
        const hit = cache.get(type)
        if (hit) return hit
        const geometry = buildPiece(PIECE_SIZES[type])
        cache.set(type, geometry)
        return geometry
}
