import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { LIGHT, MICRO } from '../src/paper/const'
import { massOf } from '../src/paper/fiber'
import { SITE } from './const'
import { CENTER, collect, createZoom } from './zoom'

const SIZE = 640

const ZOOM = 40

const TILTS = [5, 9, 14, 21, 30, 42, 58, 80]

const TURNS = 8

const TAU = Math.PI * 2

const round = (v: number) => Math.round(v * 10000) / 10000

const main = async () => {
        const fibers = collect(ZOOM, MICRO.grain, MICRO.field)
        const { high, unit } = createZoom(ZOOM, SIZE, fibers, MICRO)
        const block = MICRO.grain * unit
        const half = Math.ceil(SIZE / block / 2) + 3
        const wide = half * 2 + 1
        const x0 = Math.floor(CENTER[0]) - half
        const y0 = Math.floor(CENTER[1]) - half
        const sheet = new Float32Array(wide * wide)
        for (const f of fibers) {
                const m = massOf(f.id)
                const dx = Math.cos(f.angle)
                const dy = Math.sin(f.angle)
                const major = Math.max(Math.abs(dx), Math.abs(dy))
                for (let k = 0; k < Math.round(f.long * major); k++) {
                        const px = Math.floor(f.x + (dx * (k + 0.5)) / major) - x0
                        const py = Math.floor(f.y + (dy * (k + 0.5)) / major) - y0
                        const isIn = px >= 0 && py >= 0 && px < wide && py < wide
                        if (isIn) sheet[py * wide + px] += (m.weight / major) * (1 + LIGHT.top * m.top)
                }
        }
        const cell = (i: number, j: number) => sheet[Math.min(wide - 1, Math.max(0, j)) * wide + Math.min(wide - 1, Math.max(0, i))]
        const tall = (x: number, y: number) => {
                const ix = Math.floor(x - x0 - 0.5)
                const iy = Math.floor(y - y0 - 0.5)
                const tx = x - x0 - 0.5 - ix
                const ty = y - y0 - 0.5 - iy
                return (cell(ix, iy) * (1 - tx) + cell(ix + 1, iy) * tx) * (1 - ty) + (cell(ix, iy + 1) * (1 - tx) + cell(ix + 1, iy + 1) * tx) * ty
        }
        const relief = (x: number, y: number, turn: number) => {
                const gx = (tall(x + LIGHT.soft, y) - tall(x - LIGHT.soft, y)) / (2 * LIGHT.soft)
                const gy = (tall(x, y + LIGHT.soft) - tall(x, y - LIGHT.soft)) / (2 * LIGHT.soft)
                return -(gx * Math.cos(turn) + gy * Math.sin(turn))
        }
        const at = (x: number, y: number) => high[Math.min(SIZE - 1, Math.max(0, Math.round(y))) * SIZE + Math.min(SIZE - 1, Math.max(0, Math.round(x)))]
        const shine = (x: number, y: number, tilt: number, turn: number) => {
                const gx = (at(x + 1, y) - at(x - 1, y)) * 0.5
                const gy = (at(x, y + 1) - at(x, y - 1)) * 0.5
                const face = (-gx * Math.cos(turn) * Math.cos(tilt) - gy * Math.sin(turn) * Math.cos(tilt) + Math.sin(tilt)) / Math.hypot(gx, gy, 1)
                if (face <= 0) return 0
                for (let s = 1.5; s < Math.min(100, 16 / Math.tan(tilt)); s += 1.5) if (at(x + Math.cos(turn) * s, y + Math.sin(turn) * s) > at(x, y) + s * Math.tan(tilt)) return 0
                return face
        }
        const spots: number[][] = []
        for (let j = Math.ceil(CENTER[1] - SIZE / block / 2 + 3); j < CENTER[1] + SIZE / block / 2 - 4; j++) for (let i = Math.ceil(CENTER[0] - SIZE / block / 2 + 3); i < CENTER[0] + SIZE / block / 2 - 4; i++) spots.push([i, j, (i - CENTER[0]) * block + SIZE / 2, (j - CENTER[1]) * block + SIZE / 2])
        const gain: number[] = []
        const match: number[] = []
        let norm = 0
        for (const deg of TILTS) {
                const tilt = (deg * Math.PI) / 180
                const xs: number[] = []
                const ys: number[] = []
                for (let k = 0; k < TURNS; k++)
                        for (const [i, j, mx, my] of spots) {
                                let sum = 0
                                let n = 0
                                for (let y = 0; y < block; y += 2)
                                        for (let x = 0; x < block; x += 2) {
                                                sum += shine(mx + x, my + y, tilt, (k * TAU) / TURNS)
                                                n++
                                        }
                                xs.push(relief(i + 0.5, j + 0.5, (k * TAU) / TURNS))
                                ys.push(sum / n)
                        }
                const avg = ys.reduce((a, v) => a + v, 0) / ys.length
                const mid = xs.reduce((a, v) => a + v, 0) / xs.length
                const sxx = xs.reduce((a, v) => a + (v - mid) ** 2, 0)
                const syy = ys.reduce((a, v) => a + (v / avg - 1) ** 2, 0)
                const sxy = xs.reduce((a, v, n) => a + (v - mid) * (ys[n] / avg - 1), 0)
                gain.push(round(sxy / sxx))
                match.push(round(sxy / Math.sqrt(sxx * syy)))
                norm = Math.sqrt(sxx / xs.length)
        }
        const fine = createZoom(1000, 256, collect(1000, MICRO.grain, MICRO.field), MICRO)
        const slopes: number[] = []
        for (let y = 2; y < 254; y += 3) for (let x = 2; x < 254; x += 3) slopes.push(Math.hypot(fine.high[y * 256 + x + 1] - fine.high[y * 256 + x - 1], fine.high[(y + 1) * 256 + x] - fine.high[(y - 1) * 256 + x]) * 0.5)
        slopes.sort((a, b) => a - b)
        const slope = slopes[Math.floor(slopes.length / 2)]
        await writeFile(resolve(SITE, 'src/paper/light.json'), JSON.stringify({ tilt: TILTS, gain, match, norm: round(norm), slope: round(slope), power: round(Math.min(48, Math.max(2, 2 / (slope * slope) - 2))), spots: spots.length }, null, 8) + '\n')
}

main()
