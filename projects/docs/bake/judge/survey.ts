import { TEXEL } from '../../src/paper/const'
import { RING, SIZE } from '../lab/const'
import { tally } from '../trait'
import type { Lab, Shot } from '../lab/types'

const spots = (count: number) => Array.from({ length: count }, (_, k) => (k === 0 ? [0, 0] : [Math.cos(k * 2.399963) * RING, Math.sin(k * 2.399963) * RING]))

export const survey = async (lab: Lab, shot: Shot, at: number[], count: number) => {
        const centre = [at[0] * TEXEL, at[1] * TEXEL]
        const fields = [] as Uint8Array[]
        for (const [dx, dy] of spots(count)) fields.push(new Uint8Array(await lab.shoot({ x: centre[0] + dx, y: centre[1] + dy, field: shot.field, size: SIZE, look: shot.look })))
        return { image: fields[0], rows: fields.flatMap((gray) => tally(gray, SIZE)) }
}
