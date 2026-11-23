export const letterOf = (index: number): string => (index < 26 ? String.fromCharCode(65 + index) : letterOf(Math.floor(index / 26) - 1) + String.fromCharCode(65 + (index % 26)))

export const leftsOf = (widths: number[]): number[] => widths.reduce<number[]>((found, width) => [...found, found[found.length - 1] + width], [0])

export const spansOf = (text: string, marks: any[][] = []) => {
        const cuts = [...new Set([0, text.length, ...marks.flatMap(([start, stop]) => [start, stop])])].filter((at) => at <= text.length).sort((a, b) => a - b)
        return cuts.slice(0, -1).map((from, order) => ({ from, text: text.slice(from, cuts[order + 1]), names: marks.filter(([start, stop]) => start <= from && from < stop).map(([, , name]) => name) }))
}
