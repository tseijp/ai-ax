const fold = (i: number, n: number) => (i < 0 ? -i - 1 : i >= n ? 2 * n - i - 1 : i)

const taps = (sigma: number) => {
        const reach = Math.ceil(sigma * 3)
        const raw = Array.from({ length: reach * 2 + 1 }, (_, i) => Math.exp((-0.5 * (i - reach) * (i - reach)) / (sigma * sigma)))
        const total = raw.reduce((a, b) => a + b, 0)
        return Float32Array.from(raw, (t) => t / total)
}

const widths = (sigma: number) => {
        const ideal = Math.sqrt(4 * sigma * sigma + 1)
        const low = Math.floor(ideal) - (Math.floor(ideal) % 2 === 0 ? 1 : 0)
        const few = Math.round((12 * sigma * sigma - 3 * low * low - 12 * low - 9) / (-4 * low - 4))
        return [0, 1, 2].map((i) => (i < few ? low : low + 2))
}

const sweep = (src: Float32Array, n: number, kernel: Float32Array, step: number) => {
        const out = new Float32Array(n * n)
        const reach = (kernel.length - 1) / 2
        const other = step === 1 ? n : 1
        for (let line = 0; line < n; line++) {
                for (let at = 0; at < n; at++) {
                        let acc = 0
                        for (let k = 0; k < kernel.length; k++) acc += kernel[k] * src[line * other + fold(at + k - reach, n) * step]
                        out[line * other + at * step] = acc
                }
        }
        return out
}

const slide = (src: Float32Array, n: number, width: number, step: number) => {
        const out = new Float32Array(n * n)
        const reach = (width - 1) / 2
        const other = step === 1 ? n : 1
        for (let line = 0; line < n; line++) {
                let acc = 0
                for (let k = -reach; k <= reach; k++) acc += src[line * other + fold(k, n) * step]
                for (let at = 0; at < n; at++) {
                        out[line * other + at * step] = acc / width
                        acc += src[line * other + fold(at + reach + 1, n) * step] - src[line * other + fold(at - reach, n) * step]
                }
        }
        return out
}

export const blur = (src: Float32Array, n: number, sigma: number) => {
        if (sigma < 3) return sweep(sweep(src, n, taps(sigma), 1), n, taps(sigma), n)
        return widths(sigma).reduce((map, width) => slide(slide(map, n, width, 1), n, width, n), src)
}

export const slope = (src: Float32Array, n: number) => {
        const dx = new Float32Array(n * n)
        const dy = new Float32Array(n * n)
        for (let i = 0; i < n * n; i++) {
                const [x, y] = [i % n, Math.floor(i / n)]
                dx[i] = (src[y * n + fold(x + 1, n)] - src[y * n + fold(x - 1, n)]) * 0.5
                dy[i] = (src[fold(y + 1, n) * n + x] - src[fold(y - 1, n) * n + x]) * 0.5
        }
        return { dx, dy }
}
