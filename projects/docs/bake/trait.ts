export const TILE = 128

export const NAMES: any = { dark: '穴の面積の割合', slit: '穴の幅', wide: '帯の太さ', flow: '隣どうしの向きの揃い', long: '束としての向きの揃い', tiny: '凹凸の量（最も細かい）', small: '凹凸の量（細かい）', mid: '凹凸の量（中くらい）', large: '凹凸の量（粗い）', beat: '等間隔の筋', edge: '細く明るい糸や縁', skew: '明暗の偏り' }

const DIRS = [
        [1, 0],
        [0, 1],
        [1, 1],
        [1, -1],
]

const observe = (img: Float32Array, size: number, ox: number, oy: number) => {
        const pin = (v: number) => Math.min(TILE - 1, Math.max(0, v))
        const raw = new Float32Array(TILE * TILE)
        for (let i = 0; i < raw.length; i++) raw[i] = img[(oy + Math.floor(i / TILE)) * size + ox + (i % TILE)]
        const mean = raw.reduce((a, v) => a + v, 0) / raw.length
        const dev = Math.sqrt(raw.reduce((a, v) => a + (v - mean) ** 2, 0) / raw.length) + 1e-6
        const mid = raw.slice().sort()[raw.length >> 1]
        const sum = new Float64Array((TILE + 1) * (TILE + 1))
        for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) sum[(y + 1) * (TILE + 1) + x + 1] = (raw[y * TILE + x] - mean) / dev + sum[y * (TILE + 1) + x + 1] + sum[(y + 1) * (TILE + 1) + x] - sum[y * (TILE + 1) + x]
        const at = (x: number, y: number) => (raw[pin(y) * TILE + pin(x)] - mean) / dev
        const box = (x: number, y: number, r: number) => {
                const x0 = Math.max(0, x - r)
                const x1 = Math.min(TILE, x + r + 1)
                const y0 = Math.max(0, y - r)
                const y1 = Math.min(TILE, y + r + 1)
                return (sum[y1 * (TILE + 1) + x1] - sum[y0 * (TILE + 1) + x1] - sum[y1 * (TILE + 1) + x0] + sum[y0 * (TILE + 1) + x0]) / ((x1 - x0) * (y1 - y0))
        }
        const near = new Float32Array(64 * 2)
        const far = new Float32Array(4 * 2)
        const out: any = { dark: 0, slit: 0, wide: 0, flow: 0, long: 0, tiny: 0, small: 0, mid: 0, large: 0, beat: 0, edge: 0, skew: 0 }
        const runs = [0, 0, 0, 0]
        let force = 0
        for (let y = 0; y < TILE; y++)
                for (let x = 0; x < TILE; x++) {
                        const gx = (at(x + 1, y) - at(x - 1, y)) * 0.5
                        const gy = (at(x, y + 1) - at(x, y - 1)) * 0.5
                        const b = [at(x, y), box(x, y, 1), box(x, y, 2), box(x, y, 4), box(x, y, 8)]
                        near[((y >> 4) * 8 + (x >> 4)) * 2] += gx * gx - gy * gy
                        near[((y >> 4) * 8 + (x >> 4)) * 2 + 1] += 2 * gx * gy
                        far[((y >> 6) * 2 + (x >> 6)) * 2] += gx * gx - gy * gy
                        far[((y >> 6) * 2 + (x >> 6)) * 2 + 1] += 2 * gx * gy
                        force += gx * gx + gy * gy
                        out.tiny += (b[0] - b[1]) ** 2 / raw.length
                        out.small += (b[1] - b[2]) ** 2 / raw.length
                        out.mid += (b[2] - b[3]) ** 2 / raw.length
                        out.large += (b[3] - b[4]) ** 2 / raw.length
                        out.skew += b[0] ** 3 / raw.length
                        if (b[0] - (at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1)) / 4 > 0.55) out.edge += 1 / raw.length
                        if (raw[y * TILE + x] < mid * 0.5) out.dark += 1 / raw.length
                }
        for (let turn = 0; turn < 2; turn++)
                for (let a = 0; a < TILE; a += 2) {
                        let lit = 0
                        let dim = 0
                        for (let b = 0; b <= TILE; b++) {
                                const isIn = b < TILE
                                const isLit = isIn && (turn ? at(a, b) : at(b, a)) > 0.2
                                const isDim = isIn && raw[turn ? b * TILE + a : a * TILE + b] < mid * 0.5
                                if (!isLit && lit) runs[0] += Math.log2(lit)
                                if (!isLit && lit) runs[1]++
                                if (!isDim && dim) runs[2] += dim
                                if (!isDim && dim) runs[3]++
                                lit = isLit ? lit + 1 : 0
                                dim = isDim ? dim + 1 : 0
                        }
                }
        for (const [ux, uy] of DIRS) {
                let low = 1
                for (let lag = 1; lag <= 32; lag++) {
                        let ac = 0
                        let n = 0
                        for (let y = Math.max(0, -uy * lag); y < TILE - Math.max(0, uy * lag); y += 2)
                                for (let x = 0; x < TILE - ux * lag; x += 2) {
                                        ac += at(x, y) * at(x + ux * lag, y + uy * lag)
                                        n++
                                }
                        low = Math.min(low, ac / n)
                        out.beat = Math.max(out.beat, ac / n - low)
                }
        }
        for (let c = 0; c < 64; c++) out.flow += Math.hypot(near[c * 2], near[c * 2 + 1]) / force
        for (let c = 0; c < 4; c++) out.long += Math.hypot(far[c * 2], far[c * 2 + 1]) / force
        out.wide = runs[0] / (runs[1] + 1e-6)
        out.slit = runs[2] / (runs[3] + 1e-6)
        return out
}

export const survey = (img: Float32Array, size: number) => {
        const tiles: any[] = []
        for (let oy = 0; oy + TILE <= size; oy += TILE / 2) for (let ox = 0; ox + TILE <= size; ox += TILE / 2) tiles.push(observe(img, size, ox, oy))
        return tiles
}

export const specOf = (tiles: any[]) => {
        const out: any = {}
        for (const key in NAMES) {
                const mean = tiles.reduce((a, t) => a + t[key], 0) / tiles.length
                out[key] = [mean, Math.sqrt(tiles.reduce((a, t) => a + (t[key] - mean) ** 2, 0) / tiles.length)]
        }
        return out
}

export const grade = (tile: any, spec: any) => {
        const points: any = {}
        let log = 0
        for (const key in NAMES) {
                const z = Math.abs(tile[key] - spec[key][0]) / (spec[key][1] + 0.1 * Math.abs(spec[key][0]) + 0.004)
                points[key] = 100 / (1 + (z * z) / 4)
                log += Math.log(points[key]) / Object.keys(NAMES).length
        }
        return { score: Math.exp(log), points }
}
