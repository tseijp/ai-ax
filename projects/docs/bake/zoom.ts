import { SIZE } from '../src/paper/const'
import { fiberOf, shapeOf, TOTAL } from '../src/paper/fiber'

const TAU = Math.PI * 2

export const CENTER = [SIZE * 0.5 + 0.37, SIZE * 0.5 + 0.61]

const hash = (x: number, y: number, s: number) => {
        let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 2246822519)) >>> 0
        h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

const value = (x: number, y: number, s: number) => {
        const ix = Math.floor(x)
        const iy = Math.floor(y)
        const fx = x - ix
        const fy = y - iy
        const ux = fx * fx * (3 - 2 * fx)
        const uy = fy * fy * (3 - 2 * fy)
        return (hash(ix, iy, s) * (1 - ux) + hash(ix + 1, iy, s) * ux) * (1 - uy) + (hash(ix, iy + 1, s) * (1 - ux) + hash(ix + 1, iy + 1, s) * ux) * uy - 0.5
}

const NEAR = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
]

const wave = (u: number) => (Math.sin(u) + 0.6 * Math.sin(u * 1.73 + 1.3) + 0.35 * Math.sin(u * 2.91 + 4.1)) / 1.95

export const collect = (zoom: number, grain: number, field: number, spot = [0, 0]) => {
        const reach = (field / zoom / grain) * 0.75
        const cx = CENTER[0] + spot[0]
        const cy = CENTER[1] + spot[1]
        const out: any[] = []
        for (let id = 0; id < TOTAL; id++) {
                const f = fiberOf(id)
                const dx = Math.cos(f.angle) * f.long
                const dy = Math.sin(f.angle) * f.long
                const t = Math.min(1, Math.max(0, ((cx - f.x) * dx + (cy - f.y) * dy) / (f.long * f.long)))
                if (Math.hypot(cx - f.x - dx * t, cy - f.y - dy * t) < reach) out.push(f)
        }
        return out
}

export const createZoom = (zoom: number, size: number, fibers: any[], M: any, spot = [0, 0]) => {
        const span = M.field / zoom
        const unit = size / span
        const left = (CENTER[0] + spot[0]) * M.grain - span / 2
        const up = (CENTER[1] + spot[1]) * M.grain - span / 2
        const step = Math.max(span / 90, 4 / unit)
        const ref = M.wide[1] * M.thick * unit
        const high = new Float32Array(size * size)
        const at = (x: number, y: number) => high[Math.min(size - 1, Math.max(0, Math.round(y))) * size + Math.min(size - 1, Math.max(0, Math.round(x)))]
        let seed = zoom * 7919 + Math.round(spot[0] * 31 + spot[1] * 17) * 104729
        const rand = () => {
                seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
                return seed / 4294967296
        }
        const lay = (x: number, y: number, angle: number, long: number, shape: any, thick: number, skin: number) => {
                const count = Math.ceil(long / step)
                const stiff = Math.max(2, Math.round((shape.wide * M.stiff) / step))
                const hop = Math.max(1, Math.round(stiff / 8))
                const xs = new Float32Array(count + 1)
                const ys = new Float32Array(count + 1)
                const half = new Float32Array(count + 1)
                const tall = new Float32Array(count + 1)
                const face = new Float32Array(count + 1)
                const base = new Float32Array(count + 1)
                const under = new Float32Array(count + 1)
                let cx = x
                let cy = y
                for (let k = 0; k <= count; k++) {
                        const s = k * step
                        const turn = angle + shape.curl * (s / long - 0.5) + 0.2 * M.curl * Math.sin(s / (90 + 160 * (shape.mark / TAU)) + shape.mark * 5)
                        const end = Math.min(1, k / 5, (count - k) / 5)
                        face[k] = Math.abs(Math.cos(shape.phase + (TAU * s) / shape.pitch))
                        half[k] = (shape.wide / 2) * unit * (0.3 + 0.7 * face[k]) * (0.3 + 0.7 * end) * (1 + 0.18 * wave(s * 0.09 + shape.mark * 10))
                        tall[k] = shape.wide * thick * unit * (0.65 + 0.5 * (1 - face[k])) * (0.45 + 0.55 * end)
                        xs[k] = (cx - left) * unit
                        ys[k] = (cy - up) * unit
                        cx += Math.cos(turn) * step
                        cy += Math.sin(turn) * step
                        under[k] = Math.max(at(xs[k], ys[k]), at(xs[k] - Math.sin(turn) * half[k] * 0.6, ys[k] + Math.cos(turn) * half[k] * 0.6), at(xs[k] + Math.sin(turn) * half[k] * 0.6, ys[k] - Math.cos(turn) * half[k] * 0.6))
                }
                for (let k = 0; k <= count; k++) {
                        let sum = 0
                        let top = 0
                        let n = 0
                        for (let j = Math.max(0, k - stiff); j <= Math.min(count, k + stiff); j += hop) {
                                sum += under[j]
                                top = Math.max(top, under[j])
                                n++
                        }
                        base[k] = (1 - M.drape) * (sum / n) + M.drape * top
                }
                for (let k = 0; k < count; k++) {
                        const dx = xs[k + 1] - xs[k]
                        const dy = ys[k + 1] - ys[k]
                        const reach = Math.max(half[k], half[k + 1]) + 1
                        const x0 = Math.max(0, Math.floor(Math.min(xs[k], xs[k + 1]) - reach))
                        const x1 = Math.min(size - 1, Math.ceil(Math.max(xs[k], xs[k + 1]) + reach))
                        const y0 = Math.max(0, Math.floor(Math.min(ys[k], ys[k + 1]) - reach))
                        const y1 = Math.min(size - 1, Math.ceil(Math.max(ys[k], ys[k + 1]) + reach))
                        for (let py = y0; py <= y1; py++)
                                for (let px = x0; px <= x1; px++) {
                                        const raw = ((px - xs[k]) * dx + (py - ys[k]) * dy) / (dx * dx + dy * dy + 1e-6)
                                        const isOut = (raw < -0.2 && k > 0) || (raw > 1.2 && k < count - 1)
                                        if (isOut) continue
                                        const t = Math.min(1, Math.max(0, raw))
                                        const ox = px - xs[k] - dx * t
                                        const oy = py - ys[k] - dy * t
                                        const far = Math.sqrt(ox * ox + oy * oy)
                                        const side = ox * -dy + oy * dx < 0 ? -1 : 1
                                        const along = (k + t) * step
                                        const wide = (half[k] + (half[k + 1] - half[k]) * t) * (1 + 0.05 * wave(along * 0.6 + side * 2 + shape.mark * 20))
                                        if (far >= wide) continue
                                        const d = (far / wide) * side
                                        const flat = face[k] + (face[k + 1] - face[k]) * t
                                        const across = (d * wide) / unit
                                        const rim = 1 + M.rim * flat * Math.min(1, Math.max(0, (Math.abs(d) - 0.62) / 0.3))
                                        const form = Math.pow(1 - d * d, 0.55) * (1 - M.groove * flat * Math.exp(-d * d * 7)) * rim
                                        const bend = across + 0.8 * wave(along * 1.3 + shape.mark * 7)
                                        const sway = bend + 0.45 * wave(along * 3.1 + bend * 1.7 + shape.mark * 3)
                                        const lane = 0.7 * wave(sway * 3.1 + shape.mark * 40 + 2.2 * wave(along * 0.7 + shape.mark)) + 0.6 * wave(sway * 8.3 + shape.mark * 9 + 2.6 * wave(along * 1.1 + shape.mark * 2))
                                        const hair = 0.5 * wave(sway * 19.7 + 3 * wave(along * 1.9 + shape.mark * 3)) + 0.4 * wave(sway * 43 + 3.2 * wave(along * 3.7 + shape.mark * 4))
                                        const fold = M.wrinkle * 0.6 * (lane + hair)
                                        const crush = M.crumple * value((px / unit) * 0.7, (py / unit) * 0.7, 3)
                                        const z = base[k] + (base[k + 1] - base[k]) * t + (tall[k] + (tall[k + 1] - tall[k]) * t) * form + (fold + crush) * skin * unit * (1 - d * d * d * d)
                                        if (z > high[py * size + px]) high[py * size + px] = z
                                }
                }
        }
        const blur = (reach: number, from = high) => {
                const tmp = new Float32Array(size * size)
                const out = new Float32Array(size * size)
                for (let y = 0; y < size; y++)
                        for (let x = 0; x < size; x++) {
                                let sum = 0
                                for (let k = -reach; k <= reach; k += 2) sum += from[y * size + Math.min(size - 1, Math.max(0, x + k))]
                                tmp[y * size + x] = sum / (reach + 1)
                        }
                for (let y = 0; y < size; y++)
                        for (let x = 0; x < size; x++) {
                                let sum = 0
                                for (let k = -reach; k <= reach; k += 2) sum += tmp[Math.min(size - 1, Math.max(0, y + k)) * size + x]
                                out[y * size + x] = sum / (reach + 1)
                        }
                return out
        }
        const bond = (reach: number) => {
                const grow = (from: Float32Array, isMax: boolean, count: number) => {
                        const out = new Float32Array(size * size)
                        for (let i = 0; i < out.length; i++) {
                                const x = i % size
                                const y = (i - x) / size
                                let v = from[i]
                                for (let k = 0; k < count; k++) {
                                        const w = from[Math.min(size - 1, Math.max(0, y + NEAR[k][1])) * size + Math.min(size - 1, Math.max(0, x + NEAR[k][0]))]
                                        v = isMax ? Math.max(v, w) : Math.min(v, w)
                                }
                                out[i] = v
                        }
                        return out
                }
                let shut: Float32Array = high
                for (let i = 0; i < reach; i++) shut = grow(shut, true, i % 2 ? 8 : 4)
                for (let i = 0; i < reach; i++) shut = grow(shut, false, i % 2 ? 8 : 4)
                shut = blur(Math.max(1, Math.round(reach / 3)), shut)
                for (let i = 0; i < high.length; i++) {
                        const xm = left + (i % size) / unit
                        const ym = up + Math.floor(i / size) / unit
                        const gap = shut[i] - high[i]
                        const isHeld = value(xm * 0.3, ym * 0.3, 11) + 0.5 * value(xm * 0.9, ym * 0.9, 12) > M.tear
                        if (gap > M.wrinkle * unit * 1.5 && isHeld) high[i] = shut[i] - Math.min(gap, M.thick * 6 * unit) * 0.25 + M.wrinkle * unit * 0.5 * value(xm * 1.7, ym * 1.7, 10)
                }
        }
        const bridge = (soft: Float32Array) => {
                const x = rand() * size
                const y = rand() * size
                const here = at(x, y)
                const isPore = here < soft[Math.floor(y) * size + Math.floor(x)] - ref * 0.12
                if (!isPore) return
                const turn = rand() * TAU
                const reach = 34 * unit
                const hit = (sign: number) => {
                        for (let r = 1; r < reach; r++) if (at(x + Math.cos(turn) * r * sign, y + Math.sin(turn) * r * sign) > here + ref * 0.2) return r * sign
                        return 0
                }
                const a = hit(-1)
                const b = hit(1)
                if (!a || !b) return
                const thin = (rand() < 0.05 ? 1.5 + rand() * 3 : 0.15 + rand() * 0.5) * unit
                const isSeen = thin >= 0.6 || rand() < thin / 0.6
                if (!isSeen) return
                const wide = Math.max(0.7, thin)
                const za = at(x + Math.cos(turn) * a, y + Math.sin(turn) * a)
                const zb = at(x + Math.cos(turn) * b, y + Math.sin(turn) * b)
                for (let r = a; r <= b; r += 0.5) {
                        const t = (r - a) / (b - a)
                        const z = za + (zb - za) * t - Math.sin(Math.PI * t) * (b - a) * 0.06
                        for (let o = -wide; o <= wide; o += 0.5) {
                                const px = Math.round(x + Math.cos(turn) * r - Math.sin(turn) * o)
                                const py = Math.round(y + Math.sin(turn) * r + Math.cos(turn) * o)
                                const isIn = px >= 0 && py >= 0 && px < size && py < size
                                if (isIn) high[py * size + px] = Math.max(high[py * size + px], z - (Math.abs(o) / wide) * 0.4 * Math.min(unit, 2))
                        }
                }
        }
        const dust = () => {
                const x = Math.floor(rand() * size)
                const y = Math.floor(rand() * size)
                const tiny = (0.2 + rand() * 0.7) * unit
                const isSeen = tiny >= 0.8 || rand() < tiny / 0.8
                if (!isSeen) return
                const r = Math.max(1, tiny)
                for (let oy = -Math.ceil(r); oy <= r; oy++)
                        for (let ox = -Math.ceil(r); ox <= r; ox++) {
                                const far = Math.hypot(ox, oy)
                                const isIn = far < r && x + ox >= 0 && y + oy >= 0 && x + ox < size && y + oy < size
                                if (isIn) high[(y + oy) * size + x + ox] += Math.sqrt(1 - (far * far) / (r * r)) * r * 0.8
                        }
        }
        for (const f of fibers) lay(f.x * M.grain, f.y * M.grain, f.angle, f.long * M.grain, shapeOf(f.id, M), M.thick, 1)
        for (let i = 0; i < Math.round(M.fine.count * (span / 1000) * (span / 1000) * 2.25); i++) {
                const wide = M.fine.wide[0] + (M.fine.wide[1] - M.fine.wide[0]) * rand() * rand()
                const isSeen = wide * unit >= 0.6 || rand() < (wide * unit) / 0.6
                if (!isSeen) continue
                const near = fibers[Math.floor(rand() * fibers.length)]
                lay(left + (rand() * 1.5 - 0.25) * span, up + (rand() * 1.5 - 0.25) * span, near.angle + (rand() - 0.5) * 1.2, M.fine.long[0] + (M.fine.long[1] - M.fine.long[0]) * rand(), { wide: Math.max(wide, 1.1 / unit), pitch: 1e9, phase: 0, curl: (rand() - 0.5) * 1.6, mark: rand() * TAU }, M.fine.thick, 0)
        }
        if (unit < 0.6) high.set(blur(1))
        if (Math.round(M.bond * unit) > 0) bond(Math.round(M.bond * unit))
        const soft = blur(Math.max(4, Math.round(9 * unit)))
        const film = () => {
                for (let y = 0; y < size; y++)
                        for (let x = 0; x < size; x++) {
                                const i = y * size + x
                                const xm = x / unit
                                const ym = y / unit
                                const isGap = soft[i] - high[i] > ref * 0.04
                                const isHeld = value(xm * 0.11, ym * 0.11, 7) + 0.5 * value(xm * 0.29, ym * 0.29, 8) > M.film
                                if (!isGap || !isHeld) continue
                                const z = soft[i] - ref * 0.03 + M.wrinkle * unit * (0.8 * value(xm * 1.7 + value(xm * 0.2, ym * 0.2, 9) * 4, ym * 1.7, 10) + 0.5 * value(xm * 4.5, ym * 4.5, 12))
                                if (z > high[i]) high[i] = z
                        }
        }
        if (unit > 0.8) film()
        for (let i = 0; i < Math.min(160000, Math.round(M.web * span * span)); i++) bridge(soft)
        for (let i = 0; i < Math.min(60000, Math.round(M.dust * span * span)); i++) dust()
        const over = blur(Math.max(6, Math.round(14 * unit)))
        const view = new Float32Array(size * size)
        for (let y = 0; y < size; y++)
                for (let x = 0; x < size; x++) {
                        const gx = (at(x + 1, y) - at(x - 1, y)) * 0.5
                        const gy = (at(x, y + 1) - at(x, y - 1)) * 0.5
                        const slope = Math.hypot(gx, gy)
                        const cave = Math.min(1, Math.max(M.shade[0], 1 - Math.max(0, over[y * size + x] - at(x, y)) / unit / M.deep))
                        view[y * size + x] = (M.shade[1] + (M.shade[2] * slope) / (1 + slope) + (M.shade[3] * (-gx * 0.5 - gy * 0.6)) / Math.sqrt(1 + slope * slope)) * cave
                }
        return { view, high, unit }
}
