import { screenCoordinate, uniform } from 'three/tsl'
import { Vector2 } from 'three/webgpu'
import type { Size } from '../types'

const LIMIT = 2700

export const shrink = uniform(1)

export const shift = uniform(new Vector2())

export const lens = screenCoordinate.mul(shrink).add(shift)

export const createLens = (size: Size) => {
        let zoom = 1
        const hold = () => {
                const room = 1 - shrink.value
                const x = Math.min(Math.max(shift.value.x, 0), size.width * size.ratio * room)
                const y = Math.min(Math.max(shift.value.y, 0), size.height * size.ratio * room)
                shift.value.set(x, y)
        }
        const move = (next: number, x: number, y: number) => {
                const at = [x * size.ratio, y * size.ratio]
                const held = [at[0] * shrink.value + shift.value.x, at[1] * shrink.value + shift.value.y]
                zoom = Math.min(Math.max(next, 1), LIMIT)
                shrink.value = 1 / zoom
                shift.value.set(held[0] - at[0] * shrink.value, held[1] - at[1] * shrink.value)
                hold()
        }
        const pan = (dx: number, dy: number) => {
                shift.value.x -= dx * size.ratio * shrink.value
                shift.value.y -= dy * size.ratio * shrink.value
                hold()
        }
        return { move, pan, get zoom() { return zoom } }
}
