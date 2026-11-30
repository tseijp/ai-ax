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

const _sorted = (marks: Mark[]): Mark[] => [...marks].sort((a, b) => a[0] - b[0] || a[2].localeCompare(b[2]))

const _joined = (marks: Mark[]): Mark[] =>
        _sorted(marks.filter(([start, stop]) => start < stop)).reduce<Mark[]>((found, mark) => {
                const last = found.findLast((seen) => seen[2] === mark[2])
                const isChained = !!last && last[3] === mark[3] && last[1] >= mark[0] && !BLOCKS.includes(mark[2])
                if (isChained) last[1] = Math.max(last[1], mark[1])
                return isChained ? found : [...found, [...mark]]
        }, [])

const _without = (marks: Mark[], start: number, stop: number, name: string): Mark[] =>
        marks.flatMap((mark): Mark[] => {
                if (mark[2] !== name || mark[1] <= start || mark[0] >= stop) return [mark]
                return [[mark[0], start, name, mark[3]], [stop, mark[1], name, mark[3]]]
        })

const _isCovered = (marks: Mark[], start: number, stop: number, name: string, value: string) => _sorted(marks.filter((mark) => mark[2] === name && mark[3] === value)).reduce((cursor, mark) => (mark[0] <= cursor && mark[1] > cursor ? mark[1] : cursor), start) >= stop

const _rows = (text: string): [from: number, to: number][] => text.split('\n').reduce<[number, number][]>((found, line) => [...found, [found.length ? found[found.length - 1][1] + 1 : 0, (found.length ? found[found.length - 1][1] + 1 : 0) + line.length]], [])

const _mapOf = (marks: Mark[], isHit: (mark: Mark) => boolean, isBlock: boolean) => Object.fromEntries(marks.filter((mark) => BLOCKS.includes(mark[2]) === isBlock && isHit(mark)).map((mark) => [mark[2], mark[3]]))

export const toggled = (marks: Mark[], start: number, stop: number, name: string, value = '1'): Mark[] => {
        const rest = _without(marks, start, stop, name)
        if (start >= stop) return marks
        return _joined(_isCovered(marks, start, stop, name, value) ? rest : [...rest, [start, stop, name, value]])
}

export const painted = (marks: Mark[], start: number, stop: number, name: string, value: string): Mark[] => {
        if (start >= stop) return marks
        return _joined(value === '' ? _without(marks, start, stop, name) : [..._without(marks, start, stop, name), [start, stop, name, value]])
}

export const blocked = (text: string, marks: Mark[], start: number, stop: number, name: string, value: string): Mark[] => {
        const rows = _rows(text).filter(([from, to]) => from <= stop && to >= start)
        const rest = rows.reduce((found, [from, to]) => _without(found, from, Math.max(to, from + 1), name), marks)
        return _joined(value === '' ? rest : [...rest, ...rows.map(([from, to]): Mark => [from, Math.max(to, from + 1), name, value])])
}

export const cleared = (marks: Mark[], start: number, stop: number): Mark[] => _joined([...new Set(marks.map((mark) => mark[2]))].filter((name) => !BLOCKS.includes(name)).reduce((found, name) => _without(found, start, stop, name), marks))

export const shifted = (marks: Mark[], before: string, after: string): Mark[] => {
        const most = Math.min(before.length, after.length)
        const head = Array.from({ length: most }).findIndex((_, at) => before[at] !== after[at])
        const lead = head < 0 ? most : head
        const tail = Array.from({ length: most - lead }).findIndex((_, at) => before[before.length - 1 - at] !== after[after.length - 1 - at])
        const cut = before.length - lead - (tail < 0 ? most - lead : tail)
        const put = after.length - lead - (tail < 0 ? most - lead : tail)
        const startOf = (at: number) => (at < lead ? at : at >= lead + cut ? at + put - cut : lead + put)
        const stopOf = (at: number) => (at <= lead ? at : at >= lead + cut ? at + put - cut : lead)
        return _joined(marks.map(([start, stop, name, value]): Mark => [startOf(start), stopOf(stop), name, value]))
}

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

export const markAt = (marks: Mark[], start: number, stop: number, name: string): string => marks.find((mark) => mark[2] === name && mark[0] <= start && mark[1] >= Math.max(stop, start + (BLOCKS.includes(name) ? 0 : 1)))?.[3] ?? ''
