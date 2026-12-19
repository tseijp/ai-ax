import { texture, uniform, vec2, vec3 } from 'three/tsl'
import { lens, shift, shrink } from '../stage/lens'
import { body } from './body'
import { FIBRE, GLARE, GLOSS, RISE } from './const'
import { createFine } from './fine'
import { readLamp } from './lamp'
import type { Shared, Sheet } from '../types'
import type { Read } from './types'

export const createLight = (shared: Shared, sheet: Sheet) => {
        const tile = uniform(1)
        const top = uniform(0)
        const slope = uniform(0)
        const rise = uniform(1)
        const spot = uniform(vec2(0))
        const read: Read = (at) => {
                const uv = at.add(vec2(0, top)).div(tile)
                return { grain: texture(sheet.grain, uv).level(0), relief: texture(sheet.relief, uv).level(0) }
        }
        const { grain, relief } = read(lens)
        const fine = createFine(shared, sheet, slope, read)
        const color = body(grain.w).mul(grain.z.mul(slope).add(1))
        const sheen = (wet: any) => {
                const ray = vec3(spot.sub(lens), rise)
                const far = ray.length()
                const tilt = relief.w.mul(wet.oneMinus()).mul((2 * sheet.depth) / FIBRE)
                const width = tilt.mul(tilt).add(GLARE * GLARE)
                const face = far.add(rise).sub(grain.z.mul(ray.y))
                const turn = face.mul(face).div(grain.z.mul(grain.z).add(1).mul(far).mul(far.add(rise)).mul(2))
                const lobe = turn.mul(width.sub(1)).add(1)
                return wet
                        .mul(width)
                        .mul(far)
                        .mul(GLOSS / 4)
                        .div(lobe.mul(lobe).mul(rise))
        }
        const update = (isNear: boolean) => {
                const { width, height, ratio } = shared.size
                const lamp = readLamp(shared.scroll.value / ratio)
                const view = shift.value.y / ratio + (height * (shrink.value - 1)) / 2
                tile.value = sheet.tile
                top.value = shared.scroll.value % sheet.tile
                slope.value = readLamp(shared.scroll.value / ratio + view).slope
                rise.value = RISE * ratio
                spot.value.set((width / 2) * ratio, (height / 2 - lamp.near) * ratio)
                if (isNear) fine.update()
        }
        return { color, sheen, fine, update }
}
