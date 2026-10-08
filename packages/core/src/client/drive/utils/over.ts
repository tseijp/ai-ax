export type Skip = (el: Element, drop: string) => boolean
const OVER = ['outline-2', '-outline-offset-2', 'rounded-lg', 'outline-ink']
const allows = (hit: Element, zone: string) => {
        const from = hit.getAttribute('data-drop-from')
        return from === null || from.split(' ').includes(zone)
}
const hitOf = (x: number, y: number, zone: string, skip: Skip): Element | null => {
        const el = document.elementFromPoint(x, y)
        const hit = el?.closest('[data-drop]')
        const drop = hit?.getAttribute('data-drop')
        if (!el || !hit || typeof drop !== 'string') return null
        if (!allows(hit, zone) || skip(el, drop)) return null
        return hit
}
const marksOf = (hit: Element): Element[] => {
        const scope = hit.closest('[data-drop-scope]') ?? document
        const marks = Array.from(scope.querySelectorAll(`[data-drop-mark="${CSS.escape(hit.getAttribute('data-drop')!)}"]`))
        if (marks.length > 0) return marks
        if (hit.hasAttribute('data-drop-scope')) return []
        return [hit]
}
export const createOver = () => {
        let _zone = ''
        let _skip: Skip = () => false
        let _hit: Element | null = null
        let _els: Element[] = []
        return {
                begin(zone: string, skip: Skip = () => false) {
                        _zone = zone
                        _skip = skip
                },
                move(x: number, y: number) {
                        const hit = hitOf(x, y, _zone, _skip)
                        if (hit === _hit) return
                        _els.forEach((el) => el.classList.remove(...OVER))
                        _hit = hit
                        _els = hit ? marksOf(hit) : []
                        _els.forEach((el) => el.classList.add(...OVER))
                },
                read() {
                        return _hit?.getAttribute('data-drop') ?? null
                },
                end() {
                        _els.forEach((el) => el.classList.remove(...OVER))
                        _els = []
                        _hit = null
                },
        }
}
export type Over = ReturnType<typeof createOver>
