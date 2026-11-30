export interface Placed {
        x: number
        y: number
        h: number
}

export const rectOf = (el?: Element | null): number[] | null => {
        const rect = el?.getBoundingClientRect()
        return rect ? [rect.left, rect.top, rect.right, rect.bottom] : null
}

export const sizeOf = (el?: Element | null): number[] | null => {
        const rect = el?.getBoundingClientRect()
        return rect && el ? [rect.width, Math.max(rect.height, el.scrollHeight)] : null
}

export const place = (anchor: number[] | null, size: number[] | null, view: number[], align: string, point: number[] | null, gap = 4, margin = 8): Placed | null => {
        const [left, top, right, bottom] = point ? [point[0], point[1], point[0], point[1]] : (anchor ?? [])
        if (left === undefined || !size) return null
        const h = Math.min(size[1], view[1] - margin * 2)
        const raw = point || align === 'left' ? left : right - size[0]
        const x = Math.min(Math.max(margin, raw), Math.max(margin, view[0] - size[0] - margin))
        const below = bottom + gap
        return { x, y: below + h > view[1] - margin ? Math.max(margin, top - h - gap) : below, h }
}

export const isSame = (left: Placed | null, right: Placed | null) => !!left && !!right && left.x === right.x && left.y === right.y && left.h === right.h
