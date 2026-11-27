import type { Col, Snap } from './types.ts'

export const widthsOf = ({ cols, drag }: Pick<Snap, 'cols' | 'drag'>): number[] => cols.map(([, width], index) => (drag && drag[0] === index ? drag[1] : width))

export const leftsOf = (widths: number[]): number[] => widths.reduce<number[]>((found, width) => [...found, found[found.length - 1] + width], [0])

export const spanOf = (snap: Pick<Snap, 'cols' | 'drag'>, left: number, wide: number): number[] => {
        const widths = widthsOf(snap)
        const lefts = leftsOf(widths)
        return widths.map((_, index) => index).filter((index) => lefts[index] < left + wide && lefts[index] + widths[index] > left)
}

export const namesOf = (cols: Col[], indexes: number[]): string[] => indexes.map((index) => cols[index][0])

export const textAt = ({ head, rows }: Pick<Snap, 'head' | 'rows'>, slot: number, name: string): string => {
        const at = head.indexOf(name)
        return at < 0 ? '' : (rows[slot]?.[at + 1] ?? '')
}
