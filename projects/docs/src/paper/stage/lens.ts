import { screenCoordinate, uniform } from 'three/tsl'
import { Vector2 } from 'three/webgpu'
import type { Size } from '../types'

const LIMIT = 2700

const EDGE = 0.25

export const shrink = uniform(1)

export const shift = uniform(new Vector2())

export const lens = screenCoordinate.mul(shrink).add(shift)

export const createLens = (size: Size) => {
        let zoom = 1
        const room = (span: number) => span * size.ratio * (1 - shrink.value)
        const hold = () => {
                const x = Math.min(Math.max(shift.value.x, 0), room(size.width))
                const y = Math.min(Math.max(shift.value.y, 0), room(size.height))
                shift.value.set(x, y)
        }
        const move = (next: number, x: number, y: number) => {
                const at = [x * size.ratio, y * size.ratio]
                const held = [at[0] * shrink.value + shift.value.x, at[1] * shrink.value + shift.value.y]
                zoom = Math.min(Math.max(next, 1), LIMIT)
                shrink.value = 1 / zoom
                shift.value.set(held[0] - at[0] * shrink.value, held[1] - at[1] * shrink.value)
        }
        const pan = (dx: number, dy: number) => {
                shift.value.x -= dx * size.ratio * shrink.value
                shift.value.y -= dy * size.ratio * shrink.value
        }
        const carry = (dy: number) => {
                shift.value.y -= dy
                hold()
        }
        const spot = (x: number, y: number) => [x * shrink.value + shift.value.x / size.ratio, y * shrink.value + shift.value.y / size.ratio]
        const lead = (band = EDGE) => {
                const all = room(size.height)
                const y = shift.value.y
                if (y > all * (1 - band)) return Math.round((y - all * EDGE) / size.ratio)
                if (y < all * band) return Math.round((y - all * (1 - EDGE)) / size.ratio)
                return 0
        }
        return {
                move,
                pan,
                carry,
                lead,
                hold,
                spot,
                get zoom() {
                        return zoom
                },
        }
}
