const _GHOST = { position: 'fixed', left: '0', top: '0', zIndex: '60', overflow: 'hidden', pointerEvents: 'none', background: '#fff', transition: 'width 0.16s ease, height 0.16s ease, left 0.16s ease, top 0.16s ease' }

const _CLONE = { width: '100%', height: '100%' }

const _SMALL = { width: '264px', height: '62px', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)' }

const _SMALL_CLONE = { display: 'flex', alignItems: 'center', padding: '12px', border: '1px solid var(--gesture-edge, #d9d9d9)', borderRadius: '12px', background: '#fff' }

const _style = (el: Element, css: Record<string, string>) => Object.assign((el as HTMLElement).style, css)

export const createGhost = () => {
        let _el: HTMLElement | null = null
        let _at = [0, 0]
        return {
                start(source: Element, x: number, y: number) {
                        const rect = source.getBoundingClientRect()
                        const clone = source.cloneNode(true) as HTMLElement
                        if (_el) return
                        _at = [x, y]
                        _el = document.createElement('div')
                        _style(_el, { ..._GHOST, left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` })
                        _style(clone, _CLONE)
                        _el.appendChild(clone)
                        document.body.appendChild(_el)
                        requestAnimationFrame(() => {
                                if (!_el) return
                                _style(_el, { ..._SMALL, left: `${x}px`, top: `${y}px` })
                                _style(clone, _SMALL_CLONE)
                                clone.querySelectorAll('[data-ghost-hide]').forEach((hide) => _style(hide, { display: 'none' }))
                        })
                },
                move(x: number, y: number) {
                        if (_el) _el.style.transform = `translate(${x - _at[0]}px, ${y - _at[1]}px)`
                },
                end() {
                        _el?.remove()
                        _el = null
                },
        }
}
