export const GRID = 4

export const cut = (n: number) => {
        const side = Math.floor(n / GRID)
        const cells = Array.from({ length: GRID * GRID }, (_, k) => ({ x: (k % GRID) * side, y: Math.floor(k / GRID) * side }))
        return cells.map((c) => Array.from({ length: side * side }, (_, i) => (c.y + Math.floor(i / side)) * n + c.x + (i % side)))
}

export const home = (x: number, y: number, n: number) => {
        const side = Math.floor(n / GRID)
        const cell = (v: number) => Math.max(0, Math.min(GRID - 1, Math.floor(v / side)))
        return cell(y) * GRID + cell(x)
}

export const sum = (ids: number[], value: (i: number) => number) => {
        let acc = 0
        for (let k = 0; k < ids.length; k++) acc += value(ids[k])
        return acc
}

export const pool = (rows: number[][]) => rows[0].map((_, k) => rows.reduce((a, r) => a + r[k], 0))
