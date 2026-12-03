import type { Box, Seg } from '@ai-ax/client-ui-slide-share'

let _isRotated = false

export const setRotated = (isOn: boolean) => void (_isRotated = isOn)

export const ptOf = (x: number, y: number): [number, number] => (_isRotated ? [y, -x] : [x, y])

export const rectOf = (node: Element): Box => {
        const rect = node.getBoundingClientRect()
        if (!_isRotated) return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height }
        return { left: rect.top, top: -rect.right, right: rect.bottom, bottom: -rect.left, width: rect.height, height: rect.width }
}

export const toScreen = (seg: Seg): Seg => (_isRotated ? { left: -(seg.top + seg.height), top: seg.left, width: seg.height, height: seg.width } : seg)

export const scaleOf = (node: HTMLElement): number => {
        const rect = node.getBoundingClientRect()
        return node.offsetWidth ? (_isRotated ? rect.height : rect.width) / node.offsetWidth || 1 : 1
}
