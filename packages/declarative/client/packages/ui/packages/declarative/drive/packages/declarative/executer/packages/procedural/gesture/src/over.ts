export type Skip = (el: Element, drop: string) => boolean

const _OVER = 'data-over'

const _allows = (hit: Element, zone: string) => {
        const from = hit.getAttribute('data-drop-from')
        return from === null || from.split(' ').includes(zone)
}

const _hitOf = (x: number, y: number, zone: string, skip: Skip): Element | null => {
        const el = document.elementFromPoint(x, y)
        const hit = el?.closest('[data-drop]')
        const drop = hit?.getAttribute('data-drop')
        if (!el || !hit || typeof drop !== 'string') return null
        return _allows(hit, zone) && !skip(el, drop) ? hit : null
}

const _marksOf = (hit: Element): Element[] => {
        const scope = hit.closest('[data-drop-scope]') ?? document
        const marks = Array.from(scope.querySelectorAll(`[data-drop-mark="${CSS.escape(hit.getAttribute('data-drop')!)}"]`))
        if (marks.length > 0) return marks
        return hit.hasAttribute('data-drop-scope') ? [] : [hit]
}

export const createOver = () => {
        let _zone = ''
        let _skip: Skip = () => false
        let _hit: Element | null = null
        let _els: Element[] = []
        const _clear = () => _els.forEach((el) => el.removeAttribute(_OVER))
        return {
                begin(zone: string, skip: Skip) {
                        _zone = zone
                        _skip = skip
                },
                move(x: number, y: number) {
                        const hit = _hitOf(x, y, _zone, _skip)
                        if (hit === _hit) return
                        _clear()
                        _hit = hit
                        _els = hit ? _marksOf(hit) : []
                        _els.forEach((el) => el.setAttribute(_OVER, ''))
                },
                read: () => _hit?.getAttribute('data-drop') ?? null,
                end() {
                        _clear()
                        _els = []
                        _hit = null
                },
        }
}
