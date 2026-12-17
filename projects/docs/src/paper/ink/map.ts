import { Fn, fwidth, length, log, max, normalize, saturate, screenCoordinate, select, smoothstep, sqrt } from 'three/tsl'
import { step, texture, vec2, vec3, vec4 } from 'three/tsl'
import { DYE, ENTRY, FEATHER, FLOOR, GLOSS, PIGMENT, RAGGED, SOFT } from './const'
import type { Shared, Sheet } from '../types'
import type { Gear } from './types'

const axis = (grain: any) => {
        const reach = length(grain)
        const flat = vec2(reach.add(grain.x), grain.y)
        const steep = vec2(grain.y, reach.sub(grain.x))
        return normalize(select(grain.x.greaterThanEqual(0), flat, steep).add(vec2(1e-5, 0))).mul(reach)
}

const fetch = (gear: Gear, cell: any) => {
        const spot = cell.div(gear.cells)
        const edge = step(0, spot.y).mul(step(spot.y, 1)).mul(step(spot.x, 1))
        return gear.state.sample(spot).mul(edge).mul(gear.live)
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

const paint = (shared: Shared, sheet: Sheet, gear: Gear) => {
        const spot = screenCoordinate.add(vec2(0, shared.scroll)).div(gear.tile)
        const fibre = axis(texture(sheet.grain, spot).rg)
        const draw = texture(sheet.relief, spot).b
        const wick = fibre.mul(draw.sub(0.5)).mul(2 * FEATHER).div(gear.micron)
        const cell = screenCoordinate.add(vec2(0, gear.slip)).div(gear.pitch).add(wick)
        const ink = fetch(gear, cell).toVar()
        const core = cover(ink.y, draw).toVar()
        const bleed = max(ink.z.mul(draw).mul(2).sub(ENTRY[1]), 0)
        const wet = smoothstep(0.02, 0.5, ink.x).mul(core)
        const film = wet.mul(GLOSS).add(1)
        const load = vec3(...PIGMENT).mul(ink.y).mul(core).add(vec3(...DYE).mul(bleed))
        return vec4(log(tone(load.mul(film), vec3(...FLOOR).div(film))).negate(), wet)
}

export const createMap = (shared: Shared, sheet: Sheet, gear: Gear) => Fn(() => paint(shared, sheet, gear))()
