export const visibleSlot = (ids: string[]): number => {
        if (typeof document === 'undefined') return ids.length
        const limit = window.innerHeight
        const rects = ids.map((id) => document.querySelector(`[data-sec="${id}"]`)?.getBoundingClientRect())
        let pos = -1
        rects.forEach((r, i) => r && r.bottom >= 0 && r.bottom <= limit && (pos = i + 1))
        if (pos >= 0) return pos
        const at = rects.findIndex((r) => r && r.top < limit && r.bottom > limit)
        return at < 0 ? ids.length : at + 1
}
