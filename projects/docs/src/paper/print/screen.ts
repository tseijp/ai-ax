import { Vector4 } from 'three/webgpu'
import { cos, fwidth, mix, smoothstep, step, uniform, vec4 } from 'three/tsl'
import { MICRON } from '../const'
import { ANGLE, FIRM, LIMIT, RULING, SEEN, SPOT } from './const'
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
        const wave = (paper: any) => {
                const pitch = period.reciprocal().mul(Math.PI * 2)
                const u = paper.x.mul(cosine).add(paper.y.mul(sine)).mul(pitch)
                const v = paper.y.mul(cosine).sub(paper.x.mul(sine)).mul(pitch)
                return cos(u).add(cos(v)).mul(0.5)
        }
        const dots = (paper: any, area: any, depth: any) => area.add(area.min(area.oneMinus()).mul(wave(paper)).mul(keep).mul(depth))
        const spots = (paper: any, area: any, depth: any) => {
                const ring = wave(paper).toVar()
                const turn = area.mul(2).sub(1).toVar()
                const rise = ring.add(turn.mul(SPOT[0])).add(turn.mul(turn).mul(turn).mul(SPOT[1])).toVar()
                const sharp = rise.div(fwidth(rise).max(1e-4)).add(0.5).saturate()
                const firm = area.min(area.oneMinus()).div(FIRM).saturate()
                const seen = smoothstep(SEEN[0], SEEN[1], fwidth(ring)).oneMinus().mul(depth)
                const flat = area.add(area.min(area.oneMinus()).mul(ring).mul(keep).mul(depth))
                return mix(flat, mix(step(0.5, area), sharp, firm), seen)
        }
        fit()
        return { period, dots, spots, fit }
}
