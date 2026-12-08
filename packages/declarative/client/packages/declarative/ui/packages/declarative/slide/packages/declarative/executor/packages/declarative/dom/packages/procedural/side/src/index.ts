const _roomOf = (el: Element | null, room: number[]): number[] => {
        const rect = el && getComputedStyle(el).overflow !== 'visible' ? el.getBoundingClientRect() : null
        if (!el) return room
        return _roomOf(el.parentElement, rect ? [Math.max(room[0], rect.left), Math.max(room[1], rect.top), Math.min(room[2], rect.right), Math.min(room[3], rect.bottom)] : room)
}

export const placed = (rect: number[] | null, room: number[], size: number[], edge: string, gap: number): number[] | null => {
        const [left, top, right, bottom] = rect ?? [0, 0, 0, 0]
        const [low, high] = [Math.max(top, room[1]), Math.min(bottom, room[3])]
        const x = edge === 'left' ? Math.max(left, room[0]) + gap : Math.min(right + gap, room[2] - size[0] - gap)
        if (!rect || high <= low || right <= room[0] || left >= room[2]) return null
        return [Math.round(x), Math.round(Math.max(room[1] + gap, Math.min(room[3] - size[1] - gap, (low + high) / 2 - size[1] / 2)))]
}

export const sideOf = (id: string, edge: string, gap: number): number[] | null => {
        const host = document.querySelector(`[data-side-anchor="${id}"]`)?.closest('[data-sec]') ?? null
        const box = document.querySelector(`[data-side="${id}"]`) as HTMLElement | null
        const rect = host?.getBoundingClientRect()
        return placed(rect ? [rect.left, rect.top, rect.right, rect.bottom] : null, _roomOf(host?.parentElement ?? null, [0, 0, window.innerWidth, window.innerHeight]), [box?.offsetWidth ?? 0, box?.offsetHeight ?? 0], edge, gap)
}
