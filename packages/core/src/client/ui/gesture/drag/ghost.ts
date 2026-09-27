import { edge } from '../../share/const'
const GHOST = {
        position: 'fixed',
        left: '0',
        top: '0',
        zIndex: '60',
        overflow: 'hidden',
        pointerEvents: 'none',
        background: '#fff',
        transition: 'width 0.16s ease, height 0.16s ease, left 0.16s ease, top 0.16s ease',
}
const CLONE = { width: '100%', height: '100%' }
const SMALL = { width: '264px', height: '62px', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)' }
const SMALL_CLONE = {
        display: 'flex',
        alignItems: 'center',
        padding: '12px',
        border: `1px solid ${edge}`,
        borderRadius: '12px',
        background: '#fff',
}
const style = (el: Element, css: Record<string, string>) => Object.assign((el as HTMLElement).style, css)
export const createGhost = () => {
        let _el: HTMLElement | null = null
        let _ax = 0
        let _ay = 0
        return {
                start(source: Element | null, x?: number, y?: number) {
                        if (!source || _el) return
                        const rect = source.getBoundingClientRect()
                        const clone = source.cloneNode(true) as HTMLElement
                        _ax = x ?? rect.left
                        _ay = y ?? rect.top
                        _el = document.createElement('div')
                        style(_el, GHOST)
                        style(clone, CLONE)
                        _el.appendChild(clone)
                        _el.style.left = `${rect.left}px`
                        _el.style.top = `${rect.top}px`
                        _el.style.width = `${rect.width}px`
                        _el.style.height = `${rect.height}px`
                        document.body.appendChild(_el)
                        requestAnimationFrame(() => {
                                if (!_el) return
                                style(_el, SMALL)
                                style(clone, SMALL_CLONE)
                                clone.querySelectorAll('[data-ghost-hide]').forEach((hide) => style(hide, { display: 'none' }))
                                _el.style.left = `${_ax}px`
                                _el.style.top = `${_ay}px`
                        })
                },
                move(x: number, y: number) {
                        if (!_el) return
                        _el.style.transform = `translate(${x - _ax}px, ${y - _ay}px)`
                },
                end() {
                        _el?.remove()
                        _el = null
                },
        }
}
export type Ghost = ReturnType<typeof createGhost>
