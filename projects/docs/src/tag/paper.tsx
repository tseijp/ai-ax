import { useEffect, useRef, useState } from 'react'
import { createPaper } from '../paper'
import { INK, PIN, RISE, SEEN } from '../paper/const'
import { canInlay, createInlay } from '../paper/inlay'
import { canDraw, motion } from '../share/motion'
import { Pager } from './page'

export const Paper = ({ children }: any) => {
        const canvas = useRef<any>(null)
        const page = useRef<HTMLDivElement>(null)
        const spacer = useRef<HTMLDivElement>(null)
        const [mode, setMode] = useState('wait')
        useEffect(() => {
                if (canDraw()) setMode(canInlay() ? 'inlaid' : 'plain')
        }, [])
        useEffect(() => {
                if (mode === 'wait') return
                const gsap = motion()
                const el = page.current!
                const paper = createPaper(canvas.current)
                const inlay = mode === 'inlaid' ? createInlay(paper.renderer, canvas.current) : null
                const parts = Array.from(el.querySelectorAll('[drawable]')) as HTMLElement[]
                const pins = Array.from(el.querySelectorAll('[data-pin]')) as HTMLElement[]
                const bar = (document.querySelector('.navbar') as HTMLElement)?.offsetHeight ?? 0
                const wanted = new Set<Element>()
                const lamp = { rise: 0 }
                const intro = gsap.to(lamp, { rise: 1, duration: RISE.intro, ease: 'none' })
                let pen: number[] | null = null
                const draw = (x: number, y: number) => {
                        if (!pen) return
                        paper.mark(pen[0], pen[1], x, y, Math.max(INK.pen[0], INK.pen[1] - Math.hypot(x - pen[0], y - pen[1]) * INK.pen[2]))
                        pen = [x, y]
                }
                const onDown = (e: PointerEvent) => {
                        pen = e.pointerType === 'touch' ? null : [e.clientX, e.clientY]
                }
                const onMove = (e: PointerEvent) => {
                        if (e.pointerType !== 'touch') draw(e.clientX, e.clientY)
                }
                const onUp = () => {
                        pen = null
                }
                const onTouch = (e: TouchEvent) => {
                        const touch = e.touches[0]
                        if (!touch) return
                        if (e.type === 'touchstart') pen = [touch.clientX, touch.clientY]
                        draw(touch.clientX, touch.clientY)
                }
                const onSize = () => {
                        paper.size()
                        if (spacer.current) spacer.current.style.height = Math.max(0, el.offsetHeight - spacer.current.offsetTop) + 'px'
                }
                const offset = (node: HTMLElement, root: HTMLElement) => {
                        let x = 0
                        let y = 0
                        for (let at: any = node; at && at !== root; at = at.offsetParent) {
                                x += at.offsetLeft
                                y += at.offsetTop
                        }
                        return [x, y]
                }
                const tick = () => {
                        const scroll = window.scrollY
                        const base = inlay ? -scroll : el.getBoundingClientRect().top
                        const list: any[] = []
                        let held0 = 0
                        for (const stage of pins) {
                                const pin = stage.parentElement!
                                held0 += Math.min(Math.max(bar - (base + pin.offsetTop), 0), pin.offsetHeight - stage.offsetHeight)
                        }
                        for (const item of parts) {
                                const stage = item.closest('[data-pin]') as HTMLElement | null
                                const pin = stage ? stage.parentElement! : item
                                const room = stage ? pin.offsetHeight - stage.offsetHeight : 0
                                const from = base + pin.offsetTop
                                const stuck = Math.round(from + Math.min(Math.max(bar - from, 0), room))
                                const pace = room ? Math.min(1, Math.max(0, (bar - from) / room)) : 0
                                const isScrub = item.hasAttribute('data-scrub')
                                const inner = isScrub ? offset(item, stage!) : [0, 0]
                                const left = (stage ?? item).offsetLeft + inner[0]
                                const top = stuck + inner[1]
                                const rows = item === stage ? Array.from(item.querySelectorAll('[data-line]')) : []
                                const now = Math.min(rows.length - 1, Math.floor((pace / PIN.last) * rows.length))
                                rows.forEach((row, i) => row.toggleAttribute('data-on', i <= now))
                                const isSeen = top + item.offsetHeight > 0 && top < window.innerHeight * (stage ? RISE.stage : SEEN)
                                const held = inlay?.items.get(item)
                                if (isSeen) item.setAttribute('data-seen', '')
                                if (isScrub) item.style.setProperty('--ax-pace', String(Math.min(1, Math.max(0, (pace - PIN.from) / (PIN.to - PIN.from)))))
                                if (!inlay) continue
                                if (!isSeen && held) inlay.drop(item)
                                if (isSeen && !held) wanted.add(item)
                                if (!isSeen || !held) continue
                                const under = isScrub ? inlay.items.get(stage!) : null
                                const isReady = !isScrub || !!under
                                if (!isReady) continue
                                const fit = isScrub ? [under.crop[0] / stage!.offsetWidth, under.crop[1] / stage!.offsetHeight] : [0, 0]
                                const box = isScrub ? [inner[0] * fit[0], inner[1] * fit[1], (item.offsetWidth * fit[0]) / held.crop[0], (item.offsetHeight * fit[1]) / held.crop[1]] : [0, 0, 1, 1]
                                canvas.current.updateElementGeometry(item, { canvasTransform: new DOMMatrix([1, 0, 0, 1, left, top]) })
                                const tail = 1 - (document.documentElement.scrollHeight - window.innerHeight - scroll) / (window.innerHeight * 0.3)
                                const rise = Math.min(lamp.rise * 1.6, Math.max(tail, (window.innerHeight * RISE.from - top) / (window.innerHeight * RISE.span), 0), 1)
                                const flow = isScrub ? Math.min(1, Math.max(0, (pace - PIN.from) / (PIN.to - PIN.from))) : stage ? undefined : rise
                                list.push({ ...held, old: isScrub ? under.cur : held.old, box, pace: flow, x: left, y: top, w: item.offsetWidth, h: item.offsetHeight })
                        }
                        if (wanted.size) canvas.current.requestPaint()
                        paper.frame(scroll - held0, inlay ? list : null, performance.now())
                }
                if (inlay) canvas.current.onpaint = (e: any) => inlay.paint(wanted, Array.from(e.changedElements ?? []), performance.now())
                const watch = new ResizeObserver(onSize)
                watch.observe(el)
                window.addEventListener('resize', onSize)
                window.addEventListener('pointermove', onMove)
                window.addEventListener('pointerdown', onDown)
                window.addEventListener('pointerup', onUp)
                window.addEventListener('touchstart', onTouch, { passive: true })
                window.addEventListener('touchmove', onTouch, { passive: true })
                window.addEventListener('touchend', onUp)
                gsap.ticker.add(tick)
                onSize()
                return () => {
                        gsap.ticker.remove(tick)
                        intro.kill()
                        watch.disconnect()
                        window.removeEventListener('resize', onSize)
                        window.removeEventListener('pointermove', onMove)
                        window.removeEventListener('pointerdown', onDown)
                        window.removeEventListener('pointerup', onUp)
                        window.removeEventListener('touchstart', onTouch)
                        window.removeEventListener('touchmove', onTouch)
                        window.removeEventListener('touchend', onUp)
                        paper.dispose()
                }
        }, [mode])
        const body = (
                <div ref={page} className="ax-page" data-mode={mode}>
                        {children}
                        <Pager />
                </div>
        )
        if (mode === 'inlaid')
                return (
                        <>
                                <canvas key="inlaid" ref={canvas} className="ax-paper" data-mode={mode} {...{ content: 'drawable', layoutsubtree: '' }}>
                                        {body}
                                </canvas>
                                <div ref={spacer} className="ax-spacer" />
                        </>
                )
        return (
                <>
                        {mode === 'plain' && <canvas key="plain" ref={canvas} className="ax-paper" data-mode={mode} aria-hidden="true" />}
                        {body}
                </>
        )
}
