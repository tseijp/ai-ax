import { GRID, home } from './part'

const WAYS = [
        [1, 0],
        [0, 1],
        [1, 1],
        [1, -1],
]

const walk = (mask: Uint8Array, n: number, dx: number, dy: number, rows: number[][]) => {
        const step = Math.hypot(dx, dy)
        const close = (x: number, y: number, length: number, slot: number) => {
                const row = rows[home(x - (dx * length) / step / 2, y - (dy * length) / step / 2, n)]
                row[slot] += length
                row[slot + 1] += length * length
        }
        const trace = (x0: number, y0: number) => {
                let [x, y, length, kind] = [x0, y0, 0, mask[y0 * n + x0]]
                while (x >= 0 && y >= 0 && x < n && y < n) {
                        const now = mask[y * n + x]
                        if (now !== kind) close(x, y, length, kind * 2)
                        length = now === kind ? length + step : step
                        kind = now
                        x += dx
                        y += dy
                }
                close(x, y, length, kind * 2)
        }
        for (let i = 0; i < n; i++) {
                if (dx !== 0) trace(0, i)
                if (dy > 0 && (dx === 0 || i > 0)) trace(i, 0)
                if (dy < 0 && i > 0) trace(i, n - 1)
        }
}

const size = (t: number[], slot: number, micron: number) => Math.log((t[slot + 1] / Math.max(t[slot], 1e-9) + 1) * micron)

export const pore = {
        size: 6,
        fill: (soft: Float32Array, raw: Float32Array, n: number, mid: number) => {
                const high = Math.min(0.98, mid * 1.5)
                const mask = Uint8Array.from(soft, (v, i) => (v < mid * 0.4 ? 0 : raw[i] > high ? 2 : 1))
                const rows = Array.from({ length: GRID * GRID }, () => new Array(6).fill(0))
                WAYS.forEach(([dx, dy]) => walk(mask, n, dx, dy, rows))
                return rows
        },
        read: (t: number[], micron: number) => [size(t, 0, micron), size(t, 2, micron), size(t, 4, micron)],
}
