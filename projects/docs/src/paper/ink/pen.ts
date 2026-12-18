import { dragEvent } from '../../event'
import { MICRON } from '../const'
import { HOLD, NIB, PAUSE, REST, SOAK } from './const'
import { createGuard } from './guard'
import type { Shared } from '../types'
import type { Flow, Pen } from './types'

export const createPen = (shared: Shared, flow: Flow): Pen => {
        const origin = [0, 0]
        const spot = [0, 0]
        const last = [0, 0]
        const held: number[][] = []
        let dwell = 0
        let stamp = 0
        let idle = 0
        let timer = 0
        let isDown = false
        let isBlank = true
        let isHeld = false
        const lay = (ax: number, ay: number, bx: number, by: number, dose: number) => {
                if (isHeld) return held.push([ax, ay, bx, by, dose])
                flow.lay(ax, ay, bx, by, dose)
        }
        const free = () => {
                isHeld = false
                held.splice(0).forEach(([ax, ay, bx, by, dose]) => flow.lay(ax, ay, bx, by, dose))
        }
        const mark = (time: number) => {
                const x = spot[0]
                const y = spot[1] + flow.frame()
                const reach = (Math.hypot(x - last[0], y - last[1]) * MICRON) / shared.size.ratio
                dwell = Math.min(dwell + time, (2 * NIB * time) / Math.max(reach, 1e-6))
                lay(last[0], last[1], x, y, Math.min(1, Math.sqrt(dwell / SOAK)))
                last[0] = x
                last[1] = y
                isBlank = false
        }
        const place = (e: any) => {
                spot[0] = (e.clientX - origin[0]) * shared.size.ratio
                spot[1] = (e.clientY - origin[1]) * shared.size.ratio
        }
        const begin = (e: any) => {
                const rect = shared.renderer.domElement.getBoundingClientRect()
                origin[0] = rect.left
                origin[1] = rect.top
                place(e)
                last[0] = spot[0]
                last[1] = spot[1] + flow.frame()
                dwell = 0
                stamp = e.timeStamp
                isDown = true
                isBlank = true
                isHeld = e.pointerType === 'touch'
                held.length = 0
                clearTimeout(timer)
                if (isHeld) timer = setTimeout(free, HOLD) as unknown as number
                lay(last[0], last[1], last[0], last[1], 0)
        }
        const end = (e: any) => {
                const isLost = e.type === 'pointercancel'
                clearTimeout(timer)
                isDown = false
                if (isLost) held.length = 0
                if (isBlank && !isLost) mark(Math.max(e.timeStamp - stamp, 1) / 1000)
                free()
        }
        const trace = (e: any) => {
                place(e)
                mark(Math.max(e.timeStamp - stamp, 1) / 1000)
                stamp = e.timeStamp
        }
        const move = (e: any) => {
                const isLost = e.pointerType === 'mouse' && e.buttons === 0
                if (isLost) return drag.dragEnd(e)
                const trail = e.getCoalescedEvents ? e.getCoalescedEvents() : []
                if (trail.length === 0) return trace(e)
                trail.forEach(trace)
        }
        const onDrag = () => {
                idle = 0
                if (drag.isDragStart) return begin(drag.event)
                if (drag.isDragging) return move(drag.event)
                if (drag.isDragEnd) end(drag.event)
        }
        const rest = (dt: number) => {
                idle += dt
                const isStill = isDown && idle > PAUSE && dwell < REST
                if (isStill) mark(isBlank ? idle : dt)
        }
        const drag = dragEvent(onDrag, (e: any) => !(e.button > 0))
        drag.mount(createGuard() as any)
        const clean = () => {
                clearTimeout(timer)
                drag.clean()
        }
        return { rest, clean }
}
