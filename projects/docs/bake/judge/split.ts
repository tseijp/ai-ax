import { GRID } from '../trait/part'

const createDice = (seed: number) => {
        let state = seed >>> 0
        return () => {
                state = (Math.imul(state, 1664525) + 1013904223) >>> 0
                return state / 4294967296
        }
}

const shuffle = (seed: number) => {
        const dice = createDice(seed)
        const order = Array.from({ length: GRID * GRID }, (_, k) => [dice(), k]).sort((a, b) => a[0] - b[0])
        return (k: number) => order.findIndex((o) => o[1] === k) % 2 === 0
}

const col = (k: number) => k % GRID

const row = (k: number) => Math.floor(k / GRID)

const SIDES = [(k: number) => col(k) < GRID / 2, (k: number) => row(k) < GRID / 2, (k: number) => (col(k) + row(k)) % 2 === 0, (k: number) => col(k) < GRID / 2 === row(k) < GRID / 2, (k: number) => col(k) % 2 === 0, (k: number) => row(k) % 2 === 0, shuffle(7), shuffle(19)]

export const halves = (rows: number[][]) => {
        const pairs = SIDES.map((isFirst) => [rows.filter((_, k) => isFirst(k)), rows.filter((_, k) => !isFirst(k))])
        return pairs.flatMap(([a, b]) => [
                [a, b],
                [b, a],
        ])
}
