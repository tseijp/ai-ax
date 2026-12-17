import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createBlock } from './block'
import { LATE, LINE, LONG, SHORT, SPEED } from './const'
import { loadPaper } from './load'
import type { Paper } from '../paper/types'
import type { Block, Press } from './types'

const createPress = (): Press => {
        const state = { front: 0, goal: 0 }
        const size = { width: 0, height: 0 }
        const blocks: Block[] = []
        let paper: Paper | null = null
        let win: HTMLElement | null = null
        let trigger: ScrollTrigger | null = null
        let watch: ResizeObserver | null = null
        let run = 0
        let born = 0
        let isOpen = false
        let isQueued = false

        const step = () => blocks.forEach((block) => block.move(state.front))

        const aim = () => {
                if (!isOpen || !win) return
                const view = win.clientHeight
                const rest = win.scrollHeight - view - win.scrollTop
                const lift = Math.min(1, Math.max(0, 1 - rest / (view * 0.5)))
                const goal = win.scrollTop + view * (LINE + (1 - LINE) * lift)
                if (goal <= state.goal) return
                const duration = Math.min(LONG, Math.max(SHORT, (goal - state.front) / SPEED))
                state.goal = goal
                gsap.to(state, { front: goal, duration, ease: 'none', overwrite: true, onUpdate: step })
        }

        const sync = () => {
                isQueued = false
                if (!win) return
                const origin = win.getBoundingClientRect().top - win.scrollTop
                blocks.forEach((block) => block.measure(origin))
                step()
                aim()
        }

        const queue = () => {
                if (isQueued) return
                isQueued = true
                requestAnimationFrame(sync)
        }

        const fit = () => {
                const isSame = !win || (win.clientWidth === size.width && win.clientHeight === size.height)
                queue()
                if (isSame) return
                size.width = win!.clientWidth
                size.height = win!.clientHeight
                paper?.resize()
        }

        const scroll = (self: ScrollTrigger) => {
                paper?.scroll(self.scroll())
                aim()
        }

        const open = (id: number) => {
                if (id !== run || !paper) return
                const isLate = performance.now() - born > LATE
                const top = win ? win.scrollTop : 0
                const seen = isLate && win ? win.clientHeight : 0
                isOpen = true
                state.front = state.goal = top + seen
                blocks.forEach((block) => block.arm(paper!))
                sync()
                document.documentElement.dataset.paper = paper.isLive ? 'live' : 'flat'
        }

        const start = ({ createPaper }: typeof import('../paper'), root: HTMLElement, id: number) => {
                if (id !== run) return
                paper = createPaper({ root })
                paper.host(win)
                paper.ready.then(() => open(id))
        }

        const skip = () => {
                document.documentElement.dataset.paper = 'none'
        }

        const shut = () => {
                run++
                gsap.killTweensOf(state)
                blocks.forEach((block) => block.clean())
                paper?.clean()
                paper = null
                isOpen = false
                document.documentElement.dataset.paper = 'wait'
        }

        const boot = (root: HTMLElement) => {
                const id = ++run
                born = performance.now()
                loadPaper().then((engine) => start(engine, root, id), skip)
                return shut
        }

        const host = (el: HTMLElement | null) => {
                trigger?.kill()
                watch?.disconnect()
                trigger = watch = null
                win = el
                paper?.host(el)
                if (!el) return
                gsap.registerPlugin(ScrollTrigger)
                trigger = ScrollTrigger.create({ scroller: el, start: 0, end: 'max', onUpdate: scroll })
                watch = new ResizeObserver(fit)
                watch.observe(el)
                blocks.forEach((block) => watch!.observe(block.el))
        }

        const add = (el: HTMLElement, base: HTMLElement | null = null) => {
                const block = createBlock(el, blocks.find((item) => item.el === base) || null)
                blocks.push(block)
                watch?.observe(el)
                if (isOpen) block.arm(paper!)
                queue()
                return () => {
                        blocks.splice(blocks.indexOf(block), 1)
                        watch?.unobserve(el)
                        block.clean()
                }
        }

        const reset = () => {
                gsap.killTweensOf(state)
                state.front = state.goal = 0
                if (win) win.scrollTop = 0
                win?.focus({ preventScroll: true })
                paper?.scroll(0)
                queue()
        }

        return { boot, host, add, reset }
}

export const press = createPress()
