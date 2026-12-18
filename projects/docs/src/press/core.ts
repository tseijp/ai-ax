import { createBlock } from './block'
import { CALM, END } from './const'
import { createEngine } from './engine'
import { createFront } from './front'
import { createWatch } from './watch'
import { createZoom } from './zoom'
import type { Stage } from '../paper/stage/types'
import type { Block, Core, Slot } from './types'

export const createCore = (root: HTMLElement): Core => {
        const size = { width: 0, height: 0, tall: 0 }
        const isCalm = matchMedia(CALM).matches
        const blocks: Block[] = []
        const front = createFront(blocks)
        const zoom = createZoom()
        let paper: Stage | null = null
        let win: HTMLElement | null = null
        let isQueued = false

        const aim = () => {
                if (paper && win) front.aim(win)
        }

        const measure = () => {
                if (!win) return
                const origin = win.getBoundingClientRect().top - win.scrollTop
                const isGrown = win.scrollHeight !== size.tall
                size.tall = win.scrollHeight
                if (isGrown) watch.refresh()
                blocks.forEach((block) => block.measure(origin))
        }

        const sync = () => {
                isQueued = false
                measure()
                front.step()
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
                engine.resize()
        }

        const scroll = (top: number) => {
                zoom.reset()
                engine.scroll(top)
                aim()
        }

        const seek = (target: Node) => {
                front.seek(target)
                aim()
        }

        const open = (next: Stage) => {
                const line = win ? win.scrollTop + win.clientHeight : 0
                paper = next
                zoom.open(next)
                front.jump(isCalm ? END : line)
                blocks.forEach((block) => block.arm(next))
                measure()
                blocks.forEach((block) => block.pass(line))
                front.step()
                aim()
        }

        const shut = () => {
                zoom.shut()
                front.stop()
                blocks.forEach((block) => block.clean())
                paper = null
        }

        const watch = createWatch({ onScroll: scroll, onFit: fit, onFocus: seek })
        const engine = createEngine({ onOpen: open, onShut: shut })

        const clean = engine.boot(root)

        const host = (el: HTMLElement | null) => {
                win = el
                zoom.host(el)
                watch.host(el)
                engine.host(el)
        }

        const add = (el: HTMLElement, slot: Slot | null) => {
                const block = createBlock(el, slot)
                blocks.push(block)
                watch.add(el)
                if (paper) block.arm(paper)
                queue()
        }

        const drop = (el: HTMLElement) => {
                const index = blocks.findIndex((block) => block.el === el)
                if (index < 0) return
                watch.drop(el)
                blocks.splice(index, 1)[0].clean()
        }

        const reset = () => {
                zoom.reset()
                front.jump(isCalm ? END : 0)
                engine.scroll(0)
                queue()
        }

        return { host, add, drop, reset, unzoom: zoom.reset, clean }
}
