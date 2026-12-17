import { screenCoordinate, texture, uniform, vec2 } from 'three/tsl'
import { body } from './body'
import { FIBRE, GLARE } from './const'
import { readLamp } from './lamp'
import type { Shared, Sheet } from '../types'

export const createLight = (shared: Shared, sheet: Sheet) => {
        const tile = uniform(1)
        const top = uniform(0)
        const slope = uniform(0)
        const gain = uniform(0)
        const half = uniform(vec2(0, 1))
        const at = screenCoordinate.add(vec2(0, top)).div(tile)
        const grain = texture(sheet.grain, at).level(0)
        const relief = texture(sheet.relief, at).level(0)
        const color = body(grain.w).mul(grain.z.mul(slope).add(1))
        const sheen = (wet: any) => {
                const tilt = relief.w.mul(wet.oneMinus()).mul((Math.SQRT2 * sheet.depth) / FIBRE)
                const width = tilt.mul(tilt).add(GLARE * GLARE)
                const face = half.y.sub(grain.z.mul(half.x))
                const turn = face.mul(face).div(grain.z.mul(grain.z).add(1))
                const lobe = turn.mul(width.sub(1)).add(1)
                return wet.mul(gain).mul(width).div(lobe.mul(lobe).mul(Math.PI))
        }
        const update = () => {
                const lamp = readLamp(shared.scroll.value / shared.size.ratio)
                tile.value = sheet.tile
                top.value = shared.scroll.value % sheet.tile
                slope.value = lamp.slope
                gain.value = lamp.gain
                half.value.set(lamp.lean, lamp.face)
        }
        return { color, sheen, update }
}
