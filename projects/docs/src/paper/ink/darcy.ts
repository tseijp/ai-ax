import { Fn, Loop, clamp, dot, float, length, max, smoothstep, step, texture, uv, vec2, vec3, vec4 } from 'three/tsl'
import { EDGE, JOINTS, NIB, STRAIN } from './const'
import type { Sheet } from '../types'
import type { Gear } from './types'

const pore = (sheet: Sheet, gear: Gear, cell: any, x: number, y: number) => {
        const spot = cell.add(vec2(x, y)).mul(gear.pitch).add(vec2(0, gear.origin)).div(gear.tile)
        return vec3(texture(sheet.relief, spot).b, texture(sheet.grain, spot).rg)
}

const head = (water: any) => water.mul(water).mul(0.5)

const ride = (cell: any) => cell.y.mul(cell.x).div(cell.x.mul(cell.x).add(STRAIN * STRAIN))

const gate = (face: any, lean: any, weight: number) => face.x.mul(lean.mul(0.5).add(0.5)).mul(weight)

const dab = (gear: Gear, cell: any, i: any) => {
        const line = gear.lines.element(i)
        const span = line.zw.sub(line.xy)
        const off = cell.sub(line.xy)
        const along = clamp(dot(off, span).div(max(dot(span, span), 1e-6)), 0, 1)
        const gap = length(off.sub(span.mul(along)))
        const nib = float(NIB).div(gear.micron)
        return smoothstep(nib.sub(EDGE), nib.add(EDGE), gap).oneMinus().mul(gear.doses.element(i))
}

const soak = (sheet: Sheet, gear: Gear) => {
        const cell = uv().mul(gear.cells)
        const from = cell.add(vec2(0, gear.rows))
        const read = (x: number, y: number) => {
                const spot = from.add(vec2(x, y)).div(gear.cells)
                return gear.state.sample(spot).mul(step(0, spot.y)).mul(step(spot.y, 1)).mul(gear.live)
        }
        const here = read(0, 0).toVar()
        const water = here.x.toVar()
        const gone = float(0).toVar()
        const come = float(0).toVar()
        const pass = (x: number, y: number, way: any) => {
                const next = read(x, y).toVar()
                const flux = head(here.x).sub(head(next.x)).mul(way).mul(gear.rate).toVar()
                water.subAssign(flux)
                gone.addAssign(max(flux, 0))
                come.addAssign(ride(next).mul(max(flux.negate(), 0)))
        }
        const a = pore(sheet, gear, cell, -0.5, -0.5).toVar()
        const b = pore(sheet, gear, cell, 0.5, -0.5).toVar()
        const c = pore(sheet, gear, cell, -0.5, 0.5).toVar()
        const d = pore(sheet, gear, cell, 0.5, 0.5).toVar()
        const east = b.add(d).mul(0.5)
        const west = a.add(c).mul(0.5)
        const north = a.add(b).mul(0.5)
        const south = c.add(d).mul(0.5)
        pass(1, 0, gate(east, east.y, 1))
        pass(-1, 0, gate(west, west.y, 1))
        pass(0, -1, gate(north, north.y.negate(), 1))
        pass(0, 1, gate(south, south.y.negate(), 1))
        pass(1, 1, gate(d, d.z, 0.5))
        pass(-1, -1, gate(a, a.z, 0.5))
        pass(1, -1, gate(b, b.z.negate(), 0.5))
        pass(-1, 1, gate(c, c.z.negate(), 0.5))
        const body = here.y.sub(ride(here).mul(gone)).add(come)
        const bleed = max(here.z.add(water).sub(here.x), 0)
        const damp = water.mul(gear.keep)
        const want = float(0).toVar()
        Loop(JOINTS, ({ i }: any) => {
                want.assign(max(want, dab(gear, cell, i)))
        })
        const dose = max(want.sub(damp), 0)
        return vec4(damp.add(dose), body.add(dose), bleed, 1)
}

export const createDarcy = (sheet: Sheet, gear: Gear) => Fn(() => soak(sheet, gear))()
