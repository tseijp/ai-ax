import { waitInput } from './input'
import { loadCore, loadPaper } from './load'
import type { Core, Press, Slot } from './types'

const createPress = (): Press => {
        const slots = new Map<HTMLElement, Slot | null>()
        let core: Core | null = null
        let win: HTMLElement | null = null
        let run = 0

        const start = ({ createCore }: typeof import('./core'), root: HTMLElement, id: number) => {
                if (id !== run) return
                core = createCore(root)
                core.host(win)
                slots.forEach((slot, el) => core!.add(el, slot))
        }

        const skip = () => {
                document.documentElement.dataset.paper = 'none'
        }

        const load = (root: HTMLElement, id: number) => {
                loadPaper().then(null, skip)
                loadCore().then((module) => start(module, root, id), skip)
        }

        const boot = (root: HTMLElement) => {
                const id = ++run
                const stop = waitInput(() => load(root, id))
                return () => {
                        run++
                        stop()
                        core?.clean()
                        core = null
                }
        }

        const host = (el: HTMLElement | null) => {
                win = el
                core?.host(el)
        }

        const add = (el: HTMLElement, slot: Slot | null = null) => {
                slots.set(el, slot)
                core?.add(el, slot)
                return () => {
                        slots.delete(el)
                        core?.drop(el)
                }
        }

        const reset = () => {
                if (win) win.scrollTop = 0
                win?.focus({ preventScroll: true })
                core?.reset()
        }

        const unzoom = () => core?.unzoom()

        return { boot, host, add, reset, unzoom }
}

export const press = createPress()
