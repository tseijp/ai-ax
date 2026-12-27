import type { Box, Metrics, Seg } from './types.ts'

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

const _unit = (m: Metrics) => m.colw + m.gap

const _clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

export const xOf = (m: Metrics, line: number) => m.left + line * _unit(m)

export const wOf = (m: Metrics, span: number) => span * m.colw + (span - 1) * m.gap

export const startOfRect = (m: Metrics, left: number) => _clamp(Math.round((left - m.left) / _unit(m)), 0, m.tracks - 1)

export const spanOfWidth = (m: Metrics, width: number) => _clamp(Math.round((width + m.gap) / _unit(m)), 1, m.tracks)
