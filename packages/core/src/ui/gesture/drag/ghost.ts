import './ghost.css'
export const createGhost = () => {
        let _el: HTMLElement | null = null
        let _ax = 0
        let _ay = 0
        return {
                start(source: Element | null, x?: number, y?: number) {
                        if (!source || _el) return
                        const rect = source.getBoundingClientRect()
                        _ax = x ?? rect.left
                        _ay = y ?? rect.top
                        _el = document.createElement('div')
                        _el.className = 'drag-ghost'
                        _el.appendChild(source.cloneNode(true))
                        _el.style.left = `${rect.left}px`
                        _el.style.top = `${rect.top}px`
                        _el.style.width = `${rect.width}px`
                        _el.style.height = `${rect.height}px`
                        document.body.appendChild(_el)
                        requestAnimationFrame(() => {
                                if (!_el) return
                                _el.classList.add('small')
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
