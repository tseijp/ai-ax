export type Mark = [start: number, stop: number, name: string, value: string]

export interface Span {
        from: number
        text: string
        marks: Record<string, string>
}

export interface Line {
        from: number
        to: number
        block: Record<string, string>
        spans: Span[]
}

export const BLOCKS = ['heading', 'align', 'list', 'indent', 'spacing']

const _HEADINGS: Record<string, [size: number, weight: number]> = { title: [40, 700], heading: [28, 700], subheading: [20, 700], normal: [16, 400], small: [13, 400] }

const _INLINE: Record<string, (value: string) => Record<string, any>> = {
        bold: () => ({ fontWeight: 700 }),
        italic: () => ({ fontStyle: 'italic' }),
        underline: () => ({ textDecoration: 'underline' }),
        strike: () => ({ textDecoration: 'line-through' }),
        color: (value) => ({ color: value }),
        fill: (value) => ({ backgroundColor: value }),
        size: (value) => ({ fontSize: Number(value) }),
        font: (value) => ({ fontFamily: value }),
        link: () => ({ color: '#00657f', textDecoration: 'underline' }),
        code: () => ({ fontFamily: 'ui-monospace, monospace' }),
}

const _rows = (text: string): [from: number, to: number][] => text.split('\n').reduce<[number, number][]>((found, line) => [...found, [found.length ? found[found.length - 1][1] + 1 : 0, (found.length ? found[found.length - 1][1] + 1 : 0) + line.length]], [])

const _mapOf = (marks: Mark[], isHit: (mark: Mark) => boolean, isBlock: boolean) => Object.fromEntries(marks.filter((mark) => BLOCKS.includes(mark[2]) === isBlock && isHit(mark)).map((mark) => [mark[2], mark[3]]))

export const linesOf = (text: string, marks: Mark[] = []): Line[] =>
        _rows(text).map(([from, to]) => {
                const inline = marks.filter((mark) => !BLOCKS.includes(mark[2]) && mark[0] < to && mark[1] > from)
                const cuts = [...new Set([from, to, ...inline.flatMap(([start, stop]) => [Math.max(from, start), Math.min(to, stop)])])].sort((a, b) => a - b)
                const spans = cuts.slice(0, -1).map((at, order): Span => ({ from: at, text: text.slice(at, cuts[order + 1]), marks: _mapOf(inline, (mark) => mark[0] <= at && mark[1] > at, false) }))
                return { from, to, block: _mapOf(marks, (mark) => mark[0] <= from && mark[1] > from, true), spans: spans.length ? spans : [{ from, text: '', marks: {} }] }
        })

export const cssOf = (marks: Record<string, string>): Record<string, any> => {
        const found = Object.keys(marks).filter((name) => Object.hasOwn(_INLINE, name)).map((name) => _INLINE[name](marks[name]))
        const lines = found.map((style) => style.textDecoration).filter(Boolean)
        return Object.assign({}, ...found, lines.length ? { textDecoration: lines.join(' ') } : {})
}

export const blockCss = (block: Record<string, string>): Record<string, any> => {
        const [size, weight] = _HEADINGS[block.heading] ?? []
        return { fontSize: size, fontWeight: weight, textAlign: block.align || undefined, lineHeight: block.spacing ? Number(block.spacing) : undefined, paddingLeft: block.indent ? Number(block.indent) * 24 : undefined }
}
