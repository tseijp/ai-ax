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
        count: number
        spans: Span[]
}

const _BLOCKS = ['heading', 'align', 'list', 'indent', 'spacing']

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

const _rows = (text: string): [from: number, to: number][] => {
        let from = 0
        return text.split('\n').map((line) => {
                from += line.length + 1
                return [from - line.length - 1, from - 1]
        })
}

const _createCounter = () => {
        let _open: [list: string, count: number][] = []
        return ({ list, indent = '0' }: Record<string, string>) => {
                const _deep = Number(indent)
                const [_kind, _last] = _open[_deep] ?? ['', 0]
                _open = list ? _open.slice(0, _deep) : []
                if (list) _open[_deep] = [list, _kind === list ? _last + 1 : 1]
                return _open[_deep]?.[1] ?? 0
        }
}

const _mapOf = (marks: Mark[], at: number): Record<string, string> => Object.fromEntries(marks.filter((mark) => mark[0] <= at && mark[1] > at).map((mark) => [mark[2], mark[3]]))

export const linesOf = (text: string, marks: Mark[] = []): Line[] => {
        const [count, blocks, inks] = [_createCounter(), marks.filter((mark) => _BLOCKS.includes(mark[2])), marks.filter((mark) => !_BLOCKS.includes(mark[2]))]
        return _rows(text).map(([from, to]) => {
                const inline = inks.filter((mark) => mark[0] < to && mark[1] > from)
                const cuts = [...new Set([from, to, ...inline.flatMap(([start, stop]) => [Math.max(from, start), Math.min(to, stop)])])].sort((a, b) => a - b)
                const spans = cuts.slice(0, -1).map((at, order): Span => ({ from: at, text: text.slice(at, cuts[order + 1]), marks: _mapOf(inline, at) }))
                const block = _mapOf(blocks, from)
                return { from, to, block, count: count(block), spans: spans.length ? spans : [{ from, text: '', marks: {} }] }
        })
}

export const cssOf = (marks: Record<string, string>): Record<string, any> => {
        const _found = Object.keys(marks).filter((name) => Object.hasOwn(_INLINE, name)).map((name) => _INLINE[name](marks[name]))
        const _lines = _found.map((style) => style.textDecoration).filter(Boolean)
        return Object.assign({}, ..._found, _lines.length ? { textDecoration: _lines.join(' ') } : {})
}

export const blockCss = (block: Record<string, string>): Record<string, any> => {
        const [size, weight] = _HEADINGS[block.heading] ?? []
        return { fontSize: size, fontWeight: weight, textAlign: block.align || undefined, lineHeight: block.spacing ? Number(block.spacing) : undefined, paddingLeft: block.indent ? Number(block.indent) * 24 : undefined }
}
