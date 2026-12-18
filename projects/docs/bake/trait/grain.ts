export const grain = {
        size: 4,
        fill: (raw: Float32Array, n: number, ids: number[], mean: number) => {
                const out = [0, 0, 0, 0]
                const at = (x: number, y: number) => raw[Math.min(n - 1, y) * n + Math.min(n - 1, x)] - mean
                for (let k = 0; k < ids.length; k++) {
                        const [x, y] = [ids[k] % n, Math.floor(ids[k] / n)]
                        const v = at(x, y)
                        out[0] += v * v * 2
                        out[1] += v * (at(x + 1, y) + at(x, y + 1))
                        out[2] += v * (at(x + 2, y) + at(x, y + 2))
                        out[3] += 2
                }
                return out
        },
        read: (t: number[]) => [0.5 * Math.log(Math.max(t[0] - 2 * t[1] + t[2], 0) / t[3] + 1e-7)],
}
