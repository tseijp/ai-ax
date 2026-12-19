import { uniform } from 'three/tsl'
import { SEED } from '../const'
import { createBlend } from './blend'
import { createDefer } from './defer'
import { createLens } from './lens'
import { createLoop } from './loop'
import { waitRest } from './rest'
import { createView } from './view'
import type { Shared } from '../types'
import type { Live, Parts, Stage, StageOptions } from './types'

export const createStage = (options: StageOptions, parts: Parts): Stage => {
        const defer = createDefer()
        const size = { width: 1, height: 1, ratio: 1 }
        const lens = createLens(size)
        let live = null as Live | null
        let page = null as HTMLElement | null
        let isDead = false
        let isOpen = false
        let top = 0
        let open = () => {}
        const tick = (dt: number, now: number) => {
                if (!live || !isOpen) return false
                shared.time.value = now
                const isWet = live.ink.step(dt)
                const isBusy = live.print.step(dt)
                live.blend.render(lens.zoom > 1)
                open()
                return isWet || isBusy
        }
        const loop = createLoop(tick)
        const clean = () => {
                if (isDead) return
                isDead = true
                loop.stop()
                lens.move(1, 0, 0)
                lens.hold()
                if (live) live.print.host(null)
                defer.stop()
                if (live) [live.blend, live.print, live.ink, live.sheet].forEach((part) => part.clean())
                live = null
                view.clean()
                open()
        }
        const lose = (why: string) => {
                if (isDead) return
                clean()
                if (options.onLost) options.onLost(why)
        }
        const view = createView(options, (why) => setTimeout(lose, 0, why))
        const shared: Shared = { renderer: view.renderer, size, scroll: uniform(0), time: uniform(0), wake: loop.wake }
        const prove = () => (live ? live.blend.prove() : false)
        const prime = () => live?.blend.prime()
        const show = (isGood: boolean) => {
                if (isDead) return
                if (!isGood) return lose('proof')
                isOpen = true
                loop.wake()
                if (live!.print.isLive) waitRest(page).then(prime)
        }
        const start = () => {
                if (isDead) return view.clean()
                view.fit(size)
                const sheet = parts.createSheet(shared, options.seed ?? SEED)
                const ink = parts.createInk(shared, sheet)
                const print = parts.createPrint(shared, sheet, options.root)
                live = { sheet, ink, print, blend: createBlend(shared, sheet, ink, print) }
                shared.scroll.value = Math.round(top * size.ratio)
                defer.bind(print)
                return Promise.all([sheet.ready, live.blend.warm()]).then(defer.open).then(prove).then(show)
        }
        const scroll = (y: number) => {
                const next = Math.round(y * size.ratio)
                const dy = next - shared.scroll.value
                top = y
                if (!live || !dy) return false
                shared.scroll.value = next
                lens.carry(dy)
                live.ink.shift(dy)
                live.print.shift(dy)
                loop.wake()
                return true
        }
        const resize = () => {
                if (!live) return
                view.fit(size)
                shared.scroll.value = Math.round(top * size.ratio)
                lens.hold()
                live.ink.reset()
                live.print.reset()
                loop.wake()
        }
        const ready = new Promise<void>((resolve) => {
                open = resolve
                view.init()
                        .then(start)
                        .catch((error) => lose(error.message))
        })
        const follow = (band?: number) => {
                const lead = lens.lead(band)
                if (lead && page) page.scrollTop += lead
                if (lead && page) scroll(page.scrollTop)
                lens.hold()
                loop.wake()
        }
        const zoom = (scale: number, x: number, y: number) => {
                lens.move(scale, x, y)
                follow(0)
                return lens.zoom
        }
        const pan = (dx: number, dy: number) => {
                if (!dx && !dy) return
                lens.pan(dx, dy)
                follow()
        }
        const host = (el: HTMLElement | null) => {
                page = el
                defer.host(el)
        }
        const { job } = defer
        const readLive = () => !!live && live.print.isLive
        return {
                ready,
                host,
                job,
                scroll,
                resize,
                zoom,
                pan,
                spot: lens.spot,
                clean,
                get isLive() {
                        return readLive()
                },
        }
}
