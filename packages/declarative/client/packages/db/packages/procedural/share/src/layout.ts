import type { Col, Snap } from './types.ts'

export const heldAt = ({ open, page }: Pick<Snap, 'open' | 'page'>, like: Record<string, any>) => open.filter((op) => op.page === page && Object.keys(like).every((key) => op[key] === like[key])).at(-1)

export const widthsOf = (snap: Pick<Snap, 'cols' | 'drag' | 'open' | 'page'>): number[] => snap.cols.map(([name, width], index) => (snap.drag && snap.drag[0] === index ? snap.drag[1] : Number(heldAt(snap, { type: 'style', col: name, name: 'width' })?.value ?? width)))

export const leftsOf = (widths: number[]): number[] => widths.reduce<number[]>((found, width) => [...found, found[found.length - 1] + width], [0])

export const spanOf = (snap: Pick<Snap, 'cols' | 'drag' | 'open' | 'page'>, left: number, wide: number): number[] => {
        const widths = widthsOf(snap)
        const lefts = leftsOf(widths)
        return widths.map((_, index) => index).filter((index) => lefts[index] < left + wide && lefts[index] + widths[index] > left)
}

export const namesOf = (cols: Col[], indexes: number[]): string[] => indexes.map((index) => cols[index][0])

export const textAt = (snap: Pick<Snap, 'head' | 'rows' | 'open' | 'page'>, slot: number, name: string): string => {
        const at = snap.head.indexOf(name)
        return heldAt(snap, { type: 'cell', row: snap.rows[slot]?.[0], col: name })?.text ?? (at < 0 ? '' : (snap.rows[slot]?.[at + 1] ?? ''))
}
