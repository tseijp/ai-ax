import { GUTTER, SQUARE, leftsOf, widthsOf } from '@ai-ax/client-db-share'
import type { Snap } from '@ai-ax/client-db-share'

export const letterOf = (index: number): string => (index < 26 ? String.fromCharCode(65 + index) : letterOf(Math.floor(index / 26) - 1) + String.fromCharCode(65 + (index % 26)))

export const spansOf = (text: string, marks: any[][] = []) => {
        const cuts = [...new Set([0, text.length, ...marks.flatMap(([start, stop]) => [start, stop])])].filter((at) => at <= text.length).sort((a, b) => a - b)
        return cuts.slice(0, -1).map((from, order) => ({ from, text: text.slice(from, cuts[order + 1]), names: marks.filter(([start, stop]) => start <= from && from < stop).map(([, , name]) => name) }))
}

export const boxOf = (snap: Snap, slot: number, index: number) => {
        const widths = widthsOf(snap)
        return { position: 'absolute' as const, left: (GUTTER + leftsOf(widths)[index] - snap.left) * SQUARE, top: (slot + 2) * SQUARE, width: (widths[index] ?? 0) * SQUARE, height: SQUARE }
}

export const labelBox = (left: number, top: number, width: number) => ({ position: 'absolute' as const, left: left * SQUARE, top: top * SQUARE, width: width * SQUARE, height: SQUARE })

export const colAt = (snap: Snap, square: number): number => {
        const widths = widthsOf(snap)
        const lefts = leftsOf(widths)
        return widths.findIndex((width, index) => lefts[index] <= square && square < lefts[index] + width)
}
