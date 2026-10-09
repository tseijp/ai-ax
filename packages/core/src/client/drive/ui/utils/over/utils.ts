export type Skip = (el: Element, drop: string) => boolean
export const OVER = ['outline-2', '-outline-offset-2', 'rounded-lg', 'outline-ink']
const allows = (hit: Element, zone: string) => {
        const from = hit.getAttribute('data-drop-from')
        return from === null || from.split(' ').includes(zone)
}
export const hitOf = (x: number, y: number, zone: string, skip: Skip): Element | null => {
        const el = document.elementFromPoint(x, y)
        const hit = el?.closest('[data-drop]')
        const drop = hit?.getAttribute('data-drop')
        if (!el || !hit || typeof drop !== 'string') return null
        if (!allows(hit, zone) || skip(el, drop)) return null
        return hit
}
export const marksOf = (hit: Element): Element[] => {
        const scope = hit.closest('[data-drop-scope]') ?? document
        const marks = Array.from(scope.querySelectorAll(`[data-drop-mark="${CSS.escape(hit.getAttribute('data-drop')!)}"]`))
        if (marks.length > 0) return marks
        if (hit.hasAttribute('data-drop-scope')) return []
        return [hit]
}
