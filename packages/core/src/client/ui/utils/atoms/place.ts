import type { PlaceInput, Placed } from './types'
export const place = (anchorEl?: Element | null, boxEl?: Element | null, input: PlaceInput = {}): Placed | null => {
        const { align = 'right', point = null, gap = 4, margin = 8 } = input
        const rect = anchorEl?.getBoundingClientRect()
        const box = boxEl?.getBoundingClientRect()
        const size = box && boxEl ? { width: box.width, height: Math.max(box.height, boxEl.scrollHeight) } : undefined
        const anchor = point ? { left: point.x, right: point.x, top: point.y, bottom: point.y } : rect
        if (!anchor || !size) return null
        const vw = window.innerWidth
        const vh = window.innerHeight
        const h = Math.min(size.height, vh - margin * 2)
        const raw = point || align === 'left' ? anchor.left : anchor.right - size.width
        const x = Math.min(Math.max(margin, raw), Math.max(margin, vw - size.width - margin))
        const below = anchor.bottom + gap
        const y = below + h > vh - margin ? Math.max(margin, anchor.top - h - gap) : below
        return { x, y, h }
}
