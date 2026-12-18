const createDice = (seed: number) => {
        let state = seed >>> 0
        return () => {
                state = (Math.imul(state, 1664525) + 1013904223) >>> 0
                return state / 4294967296
        }
}

const paint = (n: number, shade: (x: number, y: number) => number) => {
        const out = new Uint8Array(n * n)
        for (let i = 0; i < n * n; i++) out[i] = Math.max(0, Math.min(255, Math.round(shade(i % n, Math.floor(i / n)))))
        return out
}

const soften = (gray: Uint8Array, n: number, reach: number) => {
        const at = (x: number, y: number) => gray[Math.max(0, Math.min(n - 1, y)) * n + Math.max(0, Math.min(n - 1, x))]
        const taps = Array.from({ length: reach * 2 + 1 }, (_, k) => k - reach)
        const wide = paint(n, (x, y) => taps.reduce((a, d) => a + at(x + d, y), 0) / taps.length)
        const read = (x: number, y: number) => wide[Math.max(0, Math.min(n - 1, y)) * n + x]
        return paint(n, (x, y) => taps.reduce((a, d) => a + read(x, y + d), 0) / taps.length)
}

const stretch = (gray: Uint8Array, n: number) => {
        const mean = gray.reduce((a, v) => a + v, 0) / gray.length
        const spread = Math.sqrt(gray.reduce((a, v) => a + (v - mean) ** 2, 0) / gray.length)
        return paint(n, (x, y) => 120 + ((gray[y * n + x] - mean) / spread) * 45)
}

const fold = (v: number, n: number) => (Math.floor(v / n) % 2 === 0 ? v % n : n - 1 - (v % n))

export const fakes = (gray: Uint8Array, n: number): Record<string, Uint8Array> => {
        const dice = createDice(51)
        const at = (x: number, y: number) => gray[y * n + x]
        const snow = paint(n, () => dice() * 255)
        const half = paint(n, (x, y) => (at(x & ~1, y & ~1) + at(x | 1, y & ~1) + at(x & ~1, y | 1) + at(x | 1, y | 1)) / 4)
        return {
                noise: stretch(soften(soften(snow, n, 3), n, 3), n),
                stripes: paint(n, (x, y) => 120 + 60 * Math.sin((x + y * 0.3) / 4) + (dice() - 0.5) * 20),
                flat: paint(n, () => 126 + dice() * 4),
                turned: paint(n, (x, y) => at(y, n - 1 - x)),
                bigger: paint(n, (x, y) => at(n / 4 + (x >> 1), n / 4 + (y >> 1))),
                smaller: paint(n, (x, y) => half[fold(y * 2, n) * n + fold(x * 2, n)]),
                negative: paint(n, (x, y) => 255 - at(x, y)),
                blurred: soften(gray, n, 3),
        }
}
