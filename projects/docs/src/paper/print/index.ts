import { vec4 } from 'three/tsl'
import { createHost } from './host'
import { createJobs } from './jobs'
import { createMap } from './map'
import { isDrawable } from './probe'
import { createScreen } from './screen'
import type { Print, Shared, Sheet } from '../types'

const createStill = (shared: Shared): Print => {
        const idle = () => {}
        const jobs = createJobs(shared, false, idle)
        const { add: job, step, clean } = jobs
        const settle = () => Promise.resolve()
        return { isLive: false, map: vec4(0), near: () => vec4(0), host: idle, settle, job, step, shift: idle, reset: idle, clean }
}

const createLive = (shared: Shared, sheet: Sheet, root: HTMLElement): Print => {
        const host = createHost(shared, root, (lock, left, top) => jobs.measure(lock, left, top))
        const jobs = createJobs(shared, true, host.ask)
        const screen = createScreen(shared)
        const map = createMap(shared, sheet, host, jobs, screen)
        const reset = () => {
                host.fit()
                screen.fit()
                map.fit()
        }
        const clean = () => {
                jobs.clean()
                host.clean()
        }
        const { add: job, step } = jobs
        return { isLive: true, map: map.node, near: map.near, host: host.adopt, settle: host.settle, job, step, shift: shared.wake, reset, clean }
}

export const createPrint = (shared: Shared, sheet: Sheet, root: HTMLElement): Print => {
        if (isDrawable()) return createLive(shared, sheet, root)
        return createStill(shared)
}
