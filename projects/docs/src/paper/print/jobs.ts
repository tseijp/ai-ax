import { Vector4 } from 'three/webgpu'
import { uniformArray } from 'three/tsl'
import { JOBS } from '../const'
import { DRY } from './const'
import { clip } from './clip'
import type { Job, Shared } from '../types'
import type { Entry, Jobs } from './types'

const START = { aim: 0, now: 0, dry: 0, still: DRY, box: [0, 0, 0, 0] }

const isWet = (entry: Entry) => entry.dry < entry.now

const isOpen = (entry: Entry) => isWet(entry) || (!entry.isOver && entry.now < 1)

const area = (entry: Entry) => (entry.box[2] - entry.box[0]) * (entry.box[3] - entry.box[1])

const rank = (a: Entry, b: Entry) => Number(b.isOver) - Number(a.isOver) || area(b) - area(a)

const advance = (entry: Entry, dt: number) => {
        entry.still += dt
        entry.dry += (entry.now - entry.dry) * (1 - Math.exp(-dt / DRY))
        if (entry.still >= DRY) entry.dry = entry.now
}

export const createJobs = (shared: Shared, isLive: boolean, ask: () => void): Jobs => {
        const list: Entry[] = []
        const rects = Array.from({ length: JOBS }, () => new Vector4())
        const states = Array.from({ length: JOBS }, () => new Vector4())
        const rect = uniformArray(rects)
        const state = uniformArray(states)
        let isMoved = false
        const far = (entry: Entry) => {
                const top = shared.scroll.value
                const end = top + shared.size.height * shared.size.ratio
                return Math.max(entry.box[1] - end, top - entry.box[3], 0)
        }
        const order = (a: Entry, b: Entry) => Number(a.now === 0) - Number(b.now === 0) || far(a) - far(b)
        const pack = () => {
                const near = list.filter(isOpen).sort(order)
                const live = near.slice(0, JOBS).sort(rank)
                rects.forEach((slot, i) => slot.fromArray(live[i] ? live[i].box : [0, 0, 0, 0]))
                states.forEach((slot, i) => {
                        const entry = live[i]
                        if (!entry) return slot.set(1, 1, 0, 0)
                        slot.set(entry.now, entry.dry, 1 - Math.min(entry.still / DRY, 1), entry.isOver ? 1 : 0)
                })
        }
        const measure = (lock: number, left: number, top: number) => {
                const ratio = shared.size.ratio
                list.forEach((entry) => {
                        const box = entry.el.getBoundingClientRect()
                        const x = (box.left - left) * ratio
                        const y = (box.top - top) * ratio + lock
                        entry.box = [x - 1, y - 1, x + box.width * ratio + 1, y + box.height * ratio + 1]
                        if (entry.isOver) entry.now = entry.aim
                })
                pack()
        }
        const set = (entry: Entry, progress: number) => {
                const next = Math.min(Math.max(progress, 0), 1)
                if (next === entry.aim) return
                if (next > entry.aim) entry.still = 0
                entry.aim = next
                entry.dry = Math.min(entry.dry, next)
                if (!isLive || entry.isOver) clip(entry.el, next)
                if (!entry.isOver) entry.now = next
                isMoved = true
                shared.wake()
        }
        const drop = (entry: Entry) => {
                const at = list.indexOf(entry)
                if (at < 0) return
                list.splice(at, 1)
                entry.el.style.removeProperty('clip-path')
                isMoved = true
                shared.wake()
        }
        const add = (el: Element, isOver = false): Job => {
                const entry: Entry = { el: el as HTMLElement, isOver, ...START }
                list.push(entry)
                if (!isLive || isOver) clip(entry.el, 0)
                isMoved = true
                ask()
                shared.wake()
                return { set: (progress: number) => set(entry, progress), drop: () => drop(entry) }
        }
        const step = (dt: number) => {
                const isBusy = isLive && (isMoved || list.some(isWet))
                list.forEach((entry) => advance(entry, dt))
                pack()
                isMoved = false
                return isBusy
        }
        const clean = () => list.slice().forEach(drop)
        return { rect, state, add, measure, step, clean }
}
