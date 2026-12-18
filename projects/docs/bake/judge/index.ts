import { TRAITS, derive } from '../trait'
import type { Verdict, Yard } from './types'

const FLOORS = TRAITS.flatMap((t) => t.floor)

const NAMES = TRAITS.flatMap((t) => t.names)

const STARTS = TRAITS.map((_, g) => TRAITS.slice(0, g).reduce((a, t) => a + t.names.length, 0))

const LEAST = 0.02

const mark = (z: number) => Math.max(LEAST, Math.exp(-0.5 * Math.pow(Math.max(0, Math.abs(z) - 1) / 0.75, 2)))

const blend = (marks: number[]) => Math.exp(marks.reduce((a, m) => a + Math.log(m), 0) / marks.length)

const round = (v: number) => Math.round(v * 1000) / 1000

export const createYard = (rows: number[][], micron: number): Yard => {
        const n = rows.length
        const mean = derive(rows, micron)
        const drops = rows.map((_, k) =>
                derive(
                        rows.filter((_, i) => i !== k),
                        micron,
                ),
        )
        const centre = mean.map((_, i) => drops.reduce((a, d) => a + d[i], 0) / n)
        const error = mean.map((_, i) => Math.sqrt(((n - 1) / n) * drops.reduce((a, d) => a + (d[i] - centre[i]) ** 2, 0)))
        return { mean, error }
}

export const rate = (yard: Yard, rows: number[][], micron: number): Verdict => {
        const own = createYard(rows, micron)
        const z = own.mean.map((v, i) => (v - yard.mean[i]) / Math.hypot(yard.error[i], own.error[i], FLOORS[i]))
        const marks = z.map(mark)
        const means = TRAITS.map((t, g) => blend(marks.slice(STARTS[g], STARTS[g] + t.names.length)))
        const groups = Object.fromEntries(TRAITS.map((t, g) => [t.group, Math.round(means[g] * 100)]))
        const traits = Object.fromEntries(NAMES.map((name, i) => [name, [round(own.mean[i]), round(yard.mean[i]), round(z[i])]]))
        return { score: Math.round(blend(means) * 1000) / 10, groups, traits }
}
