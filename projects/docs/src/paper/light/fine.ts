import { Fn, dFdx, dFdy, exp, screenCoordinate, uniform, vec2 } from 'three/tsl'
import { Vector2 } from 'three/webgpu'
import { MICRON, TEXEL, TILE } from '../const'
import { field } from '../micro'
import { CALIPER, SKIN, SPREAD } from '../sheet/const'
import { shift, shrink } from '../stage/lens'
import { FIBRE } from './const'
import type { Shared, Sheet } from '../types'

const PERIOD = TILE * TEXEL

export const createFine = (shared: Shared, sheet: Sheet, slope: any) => {
        const base = uniform(new Vector2())
        const rest = uniform(new Vector2())
        const pitch = uniform(1)
        const fade = uniform(0)
        const skin = uniform(0)
        const read = Fn(() => field(base, screenCoordinate.mul(pitch).add(rest), pitch))
        const face = (cell: any, sunk: any) => {
                const lift = vec2(dFdx(cell.x), dFdy(cell.x)).mul(sheet.depth).div(pitch).toVar()
                const lit = lift.y.mul(slope).add(1).max(0).div(lift.dot(lift).add(1).sqrt())
                return lit.mul(exp(sunk.mul(slope.abs()).mul(CALIPER / FIBRE)))
        }
        const update = () => {
                const { width, height, ratio } = shared.size
                const micron = MICRON / ratio
                const from = [shift.value.x, shift.value.y + shared.scroll.value].map((at) => (at * micron) % PERIOD)
                const reach = (Math.sqrt((width * height) / Math.PI) * MICRON * shrink.value) / SPREAD
                const kept = 1 - (1 + reach) * Math.exp(-reach)
                base.value.set(Math.round(from[0]), Math.round(from[1]))
                rest.value.set(from[0] - base.value.x, from[1] - base.value.y)
                pitch.value = micron * shrink.value
                fade.value = 1 - shrink.value * shrink.value
                skin.value = (fade.value * SKIN) / (SKIN + (1 - SKIN) * kept)
        }
        return { read, face, fade, skin, update }
}
