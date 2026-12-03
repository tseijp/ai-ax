import { BLOCKS, blocked, heldAt, leftsOf, painted, textAt, toggled, widthsOf } from '@ai-ax/client-db-share'
import { send } from '@ai-ax/client-db-compiler-share'
import type { Code } from '@ai-ax/share'
import type { Mark, Snap } from '@ai-ax/client-db-share'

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

const _TOGGLES = ['bold', 'italic', 'underline', 'strike', 'code']

export const toMarked = (text: string, marks: Mark[], start: number, stop: number, name: string, value?: string): Mark[] => {
        if (BLOCKS.includes(name)) return blocked(text, marks, start, stop, name, value ?? '')
        return _TOGGLES.includes(name) && value === undefined ? toggled(marks, start, stop, name) : painted(marks, start, stop, name, value ?? '')
}

export const spotOf = (snap: Snap): [slot: number, index: number] => (snap.menu ? [snap.menu.slot, snap.menu.index] : (snap.sel ?? [-2, -1]))

export const cellOf = (snap: Snap, row: number, col: string, text: string, marks: any[][] = []): Code => send({ type: 'cell', id: snap.id, page: snap.page, row, col, text, marks })

export const written = (snap: Snap, text: string, marks: any[][]): Code[] => {
        const target = toTarget(snap, spotOf(snap))
        if (!target || target.row === 0) return []
        return [cellOf(snap, target.row, target.col, text, marks)]
}

export const styled = (snap: Snap, row: number, index: number, name: string, value: string | null): Code[] => {
        if (!snap.cols[index]) return []
        return [send({ type: 'style', id: snap.id, page: snap.page, row, col: snap.cols[index][0], name, value })]
}

export const committed = (snap: Snap): Code[] => {
        const target = toTarget(snap)
        const { edit } = snap
        if (!edit || !target) return []
        const isSame = edit.text === toText(snap) && JSON.stringify(edit.marks) === JSON.stringify(toMarks(snap))
        const col = snap.cols[target.index][0]
        if (isSame) return []
        if (target.row !== 0) return written({ ...snap, menu: null }, edit.text, edit.marks)
        if (snap.styles[`0/${col}/label`] !== undefined) return styled(snap, 0, target.index, 'label', edit.text)
        return [send({ type: 'col.name', page: snap.page, col, name: edit.text })]
}

export const toLine = (snap: Snap, slot: number): string => snap.cols.map(([name]) => textAt(snap, slot, name)).join('\t')

export const toGrid = (text: string): string[][] => text.replace(/\r/g, '').replace(/\n$/, '').split('\n').map((line) => line.split('\t'))
