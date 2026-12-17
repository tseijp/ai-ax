import gsap from 'gsap'
import { LONG, PAUSE, SHORT, SPEED } from './const'
import type { Job, Paper } from '../paper/types'
import type { Block } from './types'

export const createBlock = (el: HTMLElement, base: Block | null): Block => {
        const own = { progress: 0 }
        let paper: Paper | null = null
        let job: Job | null = null
        let top = 0
        let height = 1
        let isOver = false
        let isBusy = false

        const start = () => {
                job = paper!.job(el)
                job.set(0)
                el.dataset.print = 'live'
        }

        const end = () => {
                job?.set(1)
                job?.drop()
                job = null
                isOver = true
                el.dataset.print = 'done'
        }

        const put = (progress: number) => {
                if (!paper || isOver || progress <= 0) return
                if (progress >= 1) return end()
                if (!job) start()
                job!.set(progress)
        }

        const follow = () => {
                if (isBusy || !base!.isDone()) return
                const duration = Math.min(LONG, Math.max(SHORT, height / SPEED))
                isBusy = true
                gsap.to(own, { progress: 1, delay: PAUSE, duration, ease: 'none', onUpdate: () => put(own.progress) })
        }

        const arm = (next: Paper) => {
                gsap.killTweensOf(own)
                own.progress = 0
                paper = next
                job = null
                isOver = isBusy = false
                el.dataset.print = 'wait'
        }

        const measure = (origin: number) => {
                const rect = el.getBoundingClientRect()
                top = rect.top - origin
                height = Math.max(1, rect.height)
        }

        const move = (front: number) => {
                if (!paper || isOver) return
                if (base) return follow()
                put((front - top) / height)
        }

        const isDone = () => isOver

        const clean = () => {
                gsap.killTweensOf(own)
                job?.drop()
                paper = job = null
                delete el.dataset.print
        }

        return { el, arm, measure, move, isDone, clean }
}
