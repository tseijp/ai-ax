import { createLab } from './lab'
import { SHOTS, SIZE } from './lab/const'
import { createYard, rate } from './judge'
import { note } from './judge/book'
import { photo, save } from './judge/photo'
import { survey } from './judge/survey'
import { tally } from './trait'
import type { Lab, Shot } from './lab/types'

const COUNT = 4

const LODS = [0.1, 2.5, 33]

const spot = () => {
        const flag = process.argv.find((arg) => arg.startsWith('--at='))
        return flag ? flag.slice(5).split(',').map(Number) : [1024, 1024]
}

const judge = async (lab: Lab, shot: Shot, at: number[]) => {
        const micron = shot.field / SIZE
        const yard = createYard(tally(await photo(shot.name), SIZE), micron)
        const { image, rows } = await survey(lab, shot, at, COUNT)
        await save(shot.name, image, SIZE)
        const whole = rate(yard, rows, micron)
        const alone = rate(yard, rows.slice(0, rows.length / COUNT), micron)
        return [shot.name, { score: whole.score, alone: alone.score, groups: whole.groups, traits: whole.traits }] as const
}

const main = async () => {
        const at = spot()
        const lab = await createLab()
        const shots = [] as (readonly [string, { score: number }])[]
        for (const shot of SHOTS) shots.push(await judge(lab, shot, at))
        const cost = [] as number[]
        for (const lod of LODS) cost.push(await lab.cost(lod))
        await lab.close()
        const hashes = Object.fromEntries(LODS.map((lod, i) => [lod, cost[i]]))
        note('zoom', { at, fields: COUNT, hashes, faults: lab.faults, shots: Object.fromEntries(shots) })
        process.stdout.write(shots.map(([name, v]) => name + ' ' + v.score).join('  ') + '\n')
}

main()
