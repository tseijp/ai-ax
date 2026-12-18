import { mix, texture, uniform, vec2, vec3 } from 'three/tsl'
import { CALIPER } from '../sheet/const'
import { lens } from '../stage/lens'
import { body, well } from './body'
import { FIBRE, GLARE, GLOSS, RISE } from './const'
import { createFine } from './fine'
import { readLamp } from './lamp'
import type { Shared, Sheet } from '../types'

export const createLight = (shared: Shared, sheet: Sheet) => {
        const tile = uniform(1)
        const top = uniform(0)
        const slope = uniform(0)
        const rise = uniform(1)
        const spot = uniform(vec2(0))
        const fine = createFine(shared, sheet, slope)
        const at = lens.add(vec2(0, top)).div(tile)
        const grain = texture(sheet.grain, at).level(0)
        const relief = texture(sheet.relief, at).level(0)
        const color = body(grain.w).mul(grain.z.mul(slope).add(1))
        const sheen = (wet: any) => {
                const ray = vec3(spot.sub(lens), rise)
                const far = ray.length()
                const tilt = relief.w.mul(wet.oneMinus()).mul((2 * sheet.depth) / FIBRE)
                const width = tilt.mul(tilt).add(GLARE * GLARE)
                const face = far.add(rise).sub(grain.z.mul(ray.y))
                const turn = face.mul(face).div(grain.z.mul(grain.z).add(1).mul(far).mul(far.add(rise)).mul(2))
                const lobe = turn.mul(width.sub(1)).add(1)
                return wet.mul(width).mul(far).mul(GLOSS / 4).div(lobe.mul(lobe).mul(rise))
        }
        const near = () => {
                const cell = fine.read().toVar()
                const sunk = cell.x.sub(relief.x).min(0).mul(fine.fade).mul(sheet.depth / CALIPER).toVar()
                const deep = grain.z.mul(slope).add(1).mul(well(grain.w, sunk)).mul(fine.skin.oneMinus())
                const shade = deep.add(fine.face(cell, sunk).mul(fine.skin))
                const hold = mix(1, cell.y.div(relief.y.max(0.05)), fine.fade)
                return { color: body(grain.w).mul(shade), hold }
        }
        const update = () => {
                const { width, height, ratio } = shared.size
                const lamp = readLamp(shared.scroll.value / ratio)
                tile.value = sheet.tile
                top.value = shared.scroll.value % sheet.tile
                slope.value = lamp.slope
                rise.value = RISE * ratio
                spot.value.set((width / 2) * ratio, (height / 2 - lamp.near) * ratio)
                fine.update()
        }
        return { color, sheen, near, update }
}
