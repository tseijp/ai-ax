import { Fn, If, fwidth, log, max, saturate, smoothstep, sqrt, step, texture, vec2, vec3, vec4 } from 'three/tsl'
import { axis } from '../micro'
import { lens } from '../stage/lens'
import { DYE, ENTRY, FEATHER, FLOOR, GLOSS, PIGMENT, RAGGED, SOFT } from './const'
import type { Ground, Shared, Sheet } from '../types'
import type { Gear } from './types'

const fetch = (gear: Gear, cell: any) => {
        const spot = cell.div(gear.cells)
        const edge = step(0, spot.y).mul(step(spot.y, 1)).mul(step(spot.x, 1))
        return gear.state.sample(spot).mul(edge)
}

const cover = (body: any, draw: any) => {
        const entry = draw.mul(-2).add(1).mul(RAGGED).add(1).mul(ENTRY[0])
        const rise = body.sub(entry).toVar()
        return saturate(rise.div(max(fwidth(rise), entry.mul(SOFT))).add(0.5))
}

const tone = (load: any, floor: any) => {
        const glow = load.add(1).sub(sqrt(load.mul(load).add(load.mul(2))))
        return floor.oneMinus().mul(glow).add(floor)
}

const paint = (gear: Gear, { fibre, draw }: Ground) => {
        const wick = fibre
                .mul(draw.sub(0.5))
                .mul(2 * FEATHER)
                .div(gear.micron)
        const cell = lens.add(vec2(0, gear.slip)).div(gear.pitch).add(wick)
        const ink = fetch(gear, cell).toVar()
        const core = cover(ink.y, draw).toVar()
        const bleed = max(ink.z.mul(draw).mul(2).sub(ENTRY[1]), 0)
        const wet = smoothstep(0.02, 0.5, ink.x).mul(core)
        const film = wet.mul(GLOSS).add(1)
        const load = vec3(...PIGMENT)
                .mul(ink.y)
                .mul(core)
                .add(vec3(...DYE).mul(bleed))
        return vec4(log(tone(load.mul(film), vec3(...FLOOR).div(film))).negate(), wet)
}

export const createMap = (shared: Shared, sheet: Sheet, gear: Gear) => {
        const near = (ground: Ground | null) =>
                Fn(() => {
                        const spot = lens.add(vec2(0, shared.scroll)).div(gear.tile)
                        const out = vec4(0).toVar()
                        If(gear.live.greaterThan(0.5), () => {
                                const coarse = { fibre: axis(texture(sheet.grain, spot).level(0).rg), draw: texture(sheet.relief, spot).level(0).b }
                                out.assign(paint(gear, ground || coarse))
                        })
                        return out
                })()
        return { node: near(null), near }
}
