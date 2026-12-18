import { createFlow } from './flow'
import { createMap } from './map'
import { createPen } from './pen'
import type { Ink, Shared, Sheet } from '../types'

export const createInk = (shared: Shared, sheet: Sheet): Ink => {
        const flow = createFlow(shared, sheet)
        const pen = createPen(shared, flow)
        const map = createMap(shared, sheet, flow.gear)
        const step = (dt: number) => {
                pen.rest(dt)
                return flow.step(dt)
        }
        const clean = () => {
                pen.clean()
                flow.clean()
        }
        return { map: map.node, near: map.near, step, shift: flow.shift, reset: flow.reset, clean }
}
