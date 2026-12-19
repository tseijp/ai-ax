import { waitRest } from './rest'
import type { Job, Print } from '../types'
import type { Wait } from './types'

export const createDefer = () => {
        let print = null as Print | null
        let held = null as HTMLElement | null
        let isOpen = false
        const waits: Wait[] = []
        const host = (el: HTMLElement | null) => {
                held = el
                if (print && isOpen) print.host(el)
        }
        const job = (el: Element): Job => {
                if (print) return print.job(el)
                const wait: Wait = { el, progress: NaN, isDropped: false, job: null }
                const set = (progress: number) => {
                        wait.progress = progress
                        if (wait.job) wait.job.set(progress)
                }
                const drop = () => {
                        wait.isDropped = true
                        if (wait.job) wait.job.drop()
                }
                waits.push(wait)
                return { set, drop }
        }
        const start = (wait: Wait, next: Print) => {
                if (wait.isDropped) return
                wait.job = next.job(wait.el)
                if (!isNaN(wait.progress)) wait.job.set(wait.progress)
        }
        const bind = (next: Print) => {
                print = next
                waits.forEach((wait) => start(wait, next))
                waits.length = 0
        }
        const adopt = () => {
                if (!print) return
                isOpen = true
                print.host(held)
                return print.settle()
        }
        const open = () => waitRest(held).then(adopt)
        const stop = () => {
                print = null
                isOpen = false
                waits.length = 0
        }
        return { host, job, bind, open, stop }
}
