import { heldAt, leftsOf, textAt, widthsOf } from '@ai-ax/client-db-share'
import type { Snap } from '@ai-ax/client-db-share'

const _clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

export const toTarget = (snap: Snap, sel: Snap['sel'] = snap.sel) => {
        const [slot, index] = sel ?? [-2, -1]
        const col: string | undefined = snap.cols[index]?.[0]
        const row: number | undefined = slot === -1 ? 0 : snap.rows[slot]?.[0]
        if (col === undefined || row === undefined) return null
        return { slot, index, row, col }
}

export const labelOf = (snap: Snap, col: string): string => snap.styles[`0/${col}/label`] ?? col

export const toText = (snap: Snap): string => {
        const target = toTarget(snap)
        if (!target) return ''
        if (target.row === 0) return labelOf(snap, target.col)
        return textAt(snap, target.slot, target.col)
}

export const toMarks = (snap: Snap): any[][] => {
        const target = toTarget(snap)
        return (target && (heldAt(snap, { type: 'cell', row: target.row, col: target.col })?.marks ?? snap.marks[`${target.row}/${target.col}`])) || []
}

export const toMoved = (snap: Snap, dx: number, dy: number): [slot: number, index: number] | null => {
        if (!snap.sel) return null
        return [_clamp(snap.sel[0] + dy, -1, Math.min(snap.rows.length, snap.tall) - 1), _clamp(snap.sel[1] + dx, 0, snap.cols.length - 1)]
}

export const toLeft = (snap: Snap, index: number): number => {
        const widths = widthsOf(snap)
        const lefts = leftsOf(widths)
        if (widths[index] === undefined) return snap.left
        if (lefts[index] < snap.left) return lefts[index]
        return Math.max(snap.left, lefts[index] + widths[index] - snap.wide)
}

export const toEdge = (snap: Snap): number => {
        const widths = widthsOf(snap)
        return Math.max(0, leftsOf(widths)[widths.length] - 1)
}

export const toToggled = (marks: any[][], start: number, stop: number): any[][] => {
        const rest = marks.filter((mark) => !(mark[2] === 'bold' && mark[0] === start))
        return rest.length === marks.length ? [...marks, [start, stop, 'bold', '1']] : rest
}

export const toLine = (snap: Snap, slot: number): string => snap.cols.map(([name]) => textAt(snap, slot, name)).join('\t')

export const toGrid = (text: string): string[][] => text.replace(/\r/g, '').replace(/\n$/, '').split('\n').map((line) => line.split('\t'))
