import { Vector4 } from 'three/webgpu'
import { cos, uniform, vec4 } from 'three/tsl'
import { MICRON } from '../const'
import { ANGLE, LIMIT, RULING } from './const'
import type { Shared } from '../types'
import type { Screen } from './types'

const TURN = ANGLE.map((angle) => (angle * Math.PI) / 180)

const fade = (rate: number) => {
        const t = Math.min(Math.max((rate - LIMIT[0]) / (LIMIT[1] - LIMIT[0]), 0), 1)
        return 1 - t * t * (3 - 2 * t)
}

const reach = (turn: number) => Math.max(Math.abs(Math.cos(turn)), Math.abs(Math.sin(turn)))

export const createScreen = (shared: Shared): Screen => {
        const cosine = vec4(...TURN.map(Math.cos))
        const sine = vec4(...TURN.map(Math.sin))
        const period = uniform(1)
        const keep = uniform(new Vector4())
        const fit = () => {
                period.value = (RULING * shared.size.ratio) / MICRON
                keep.value.fromArray(TURN.map((turn) => fade(reach(turn) / period.value)))
        }
        const dots = (paper: any, area: any, depth: any) => {
                const pitch = period.reciprocal().mul(Math.PI * 2)
                const u = paper.x.mul(cosine).add(paper.y.mul(sine)).mul(pitch)
                const v = paper.y.mul(cosine).sub(paper.x.mul(sine)).mul(pitch)
                const wave = cos(u).add(cos(v)).mul(0.5)
                return area.add(area.min(area.oneMinus()).mul(wave).mul(keep).mul(depth))
        }
        fit()
        return { period, dots, fit }
}
