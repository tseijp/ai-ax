import { CanvasTexture, LinearFilter, SRGBColorSpace, Vector2 } from 'three/webgpu'
import { uniform } from 'three/tsl'
import type { Shared } from '../types'
import type { Home, Host, Take } from './types'

const STYLE = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;display:block'

export const createHost = (shared: Shared, root: HTMLElement, onTake: Take): Host => {
        const canvas = document.createElement('canvas') as any
        const context = canvas.getContext('2d')
        const map = new CanvasTexture(canvas)
        const lock = uniform(0)
        const span = uniform(new Vector2(1, 1))
        const waits: (() => void)[] = []
        let page: HTMLElement | null = null
        let home: Home | null = null
        const wipe = () => {
                context.fillStyle = '#fff'
                context.fillRect(0, 0, canvas.width, canvas.height)
                map.needsUpdate = true
        }
        const take = () => {
                if (!page) return
                const box = canvas.getBoundingClientRect()
                wipe()
                context.drawElementImage(page, 0, 0, canvas.width, canvas.height)
                lock.value = page.scrollTop * shared.size.ratio
                onTake(lock.value, box.left, box.top)
                waits.splice(0).forEach((done) => done())
                shared.wake()
        }
        const settle = () => new Promise<void>((done) => (page ? waits.push(done) : done()))
        const fit = () => {
                canvas.width = Math.floor(shared.size.width * shared.size.ratio)
                canvas.height = Math.floor(shared.size.height * shared.size.ratio)
                span.value.set(canvas.width, canvas.height)
                map.dispose()
                wipe()
                canvas.requestPaint()
        }
        const ask = () => canvas.requestPaint()
        const release = () => {
                if (!page || !home) return
                const top = page.scrollTop
                const next = home.next && home.next.parentNode === home.parent ? home.next : null
                page.style.width = home.width
                page.style.height = home.height
                page.removeAttribute('drawable')
                home.parent.insertBefore(page, next)
                page.scrollTop = top
                page = null
                home = null
                wipe()
                waits.splice(0).forEach((done) => done())
                shared.wake()
        }
        const adopt = (el: HTMLElement | null) => {
                if (el === page) return
                release()
                if (!el) return
                const top = el.scrollTop
                const { width, height } = el.style
                home = { parent: el.parentNode as Node, next: el.nextSibling, width, height }
                el.setAttribute('drawable', '')
                el.style.width = '100%'
                el.style.height = '100%'
                canvas.appendChild(el)
                el.scrollTop = top
                page = el
                canvas.requestPaint()
        }
        const clean = () => {
                release()
                canvas.removeEventListener('paint', take)
                canvas.remove()
                map.dispose()
        }
        canvas.setAttribute('content', 'drawable')
        canvas.style.cssText = STYLE
        canvas.addEventListener('paint', take)
        root.insertBefore(canvas, root.firstChild)
        map.colorSpace = SRGBColorSpace
        map.minFilter = LinearFilter
        map.magFilter = LinearFilter
        map.generateMipmaps = false
        map.flipY = false
        fit()
        return { map, lock, span, adopt, settle, ask, fit, clean }
}
