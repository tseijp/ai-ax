import { createLab } from './lab'
import { SHOTS, SIZE } from './lab/const'
import { createYard, rate } from './judge'
import { note, stat } from './judge/book'
import { photo } from './judge/photo'
import { halves } from './judge/split'
import { survey } from './judge/survey'
import { fakes } from './judge/wrong'
import { TRAITS, tally } from './trait'
import type { Yard } from './judge/types'
import type { Shot } from './lab/types'

const COUNT = 4

const SPOTS = [
        [1024, 1024],
        [412, 318],
        [1600, 700],
        [300, 1500],
        [1750, 1800],
]

const NAMES = TRAITS.flatMap((t) => t.names)

interface Ref {
        shot: Shot
        micron: number
        gray: Uint8Array
        rows: number[][]
        yard: Yard
}

const read = async (shot: Shot): Promise<Ref> => {
        const gray = await photo(shot.name)
        const [micron, rows] = [shot.field / SIZE, tally(gray, SIZE)]
        return { shot, micron, gray, rows, yard: createYard(rows, micron) }
}

const round = (v: number) => Math.round(v * 1000) / 1000

const table = (refs: Ref[], cell: (ref: Ref) => unknown) => Object.fromEntries(refs.map((ref) => [ref.shot.name, cell(ref)]))

const self = (ref: Ref) => stat(halves(ref.rows).map(([a, b]) => rate(createYard(a, ref.micron), b, ref.micron).score))

const cross = (ref: Ref, refs: Ref[]) =>
        table(
                refs.filter((other) => other !== ref),
                (other) => rate(ref.yard, other.rows, ref.micron).score,
        )

const wrong = (ref: Ref) => Object.fromEntries(Object.entries(fakes(ref.gray, SIZE)).map(([name, gray]) => [name, rate(ref.yard, tally(gray, SIZE), ref.micron).score]))

const main = async () => {
        const refs = [] as Ref[]
        for (const shot of SHOTS) refs.push(await read(shot))
        const lab = await createLab()
        const marks = refs.map(() => [] as number[])
        for (const at of SPOTS) for (const [k, ref] of refs.entries()) marks[k].push(rate(ref.yard, (await survey(lab, ref.shot, at, COUNT)).rows, ref.micron).score)
        await lab.close()
        note('report', {
                groups: Object.fromEntries(TRAITS.map((t) => [t.group, t.names])),
                yard: table(refs, (ref) => Object.fromEntries(NAMES.map((name, i) => [name, [round(ref.yard.mean[i]), round(ref.yard.error[i])]]))),
                self: table(refs, self),
                cross: table(refs, (ref) => cross(ref, refs)),
                wrong: table(refs, wrong),
                spots: SPOTS,
                fields: COUNT,
                made: Object.fromEntries(refs.map((ref, k) => [ref.shot.name, stat(marks[k])])),
                faults: lab.faults,
        })
        process.stdout.write(refs.map((ref, k) => ref.shot.name + ' ' + stat(marks[k]).mean + ' +- ' + stat(marks[k]).spread).join('  ') + '\n')
}

main()
