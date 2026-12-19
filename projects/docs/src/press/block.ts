import type { Job, Paper } from '../paper/types'
import type { Block, Slot } from './types'

export const createBlock = (el: HTMLElement, slot: Slot | null): Block => {
        let paper: Paper | null = null
        let job: Job | null = null
        let top = Infinity
        let seen = Infinity
        let foot = Infinity
        let height = 1
        let isOver = false

        const start = () => {
                job = paper!.job(el)
                job.set(0)
                el.dataset.print = 'live'
        }

        const finish = () => {
                job?.set(1)
                job?.drop()
                job = null
                isOver = true
                el.dataset.print = 'done'
        }

        const put = (progress: number) => {
                if (!paper || isOver || progress <= 0) return
                if (progress >= 1) return finish()
                if (!job) start()
                job!.set(progress)
        }

        const arm = (next: Paper) => {
                paper = next
                job = null
                isOver = false
                el.dataset.print = 'wait'
        }

        const measure = (origin: number) => {
                const rect = el.getBoundingClientRect()
                const span = slot ? slot.frame.getBoundingClientRect() : rect
                const share = slot ? 1 / slot.count : 1
                const index = slot ? slot.index : 0
                seen = rect.top - origin
                foot = rect.bottom - origin
                height = Math.max(1, span.height * share)
                top = span.top - origin + height * index
        }

        const move = (line: number) => put((line - top) / height)

        const pass = (line: number) => {
                if (paper && !isOver && seen < line) finish()
        }

        const getBottom = () => (top === Infinity ? 0 : top + height)

        const getReach = (from: number, to: number) => (seen < to && foot > from ? getBottom() : 0)

        const clean = () => {
                job?.drop()
                paper = job = null
                delete el.dataset.print
        }

        return { el, arm, measure, move, pass, getBottom, getReach, clean }
}
