import { blockCss, cssOf, linesOf } from './line.ts'
import type { Line, Mark } from './line.ts'

const _TAGS: Record<string, string> = { title: 'h1', heading: 'h2', subheading: 'h3' }

const _LISTS: Record<string, string> = { bullet: 'ul', number: 'ol' }

const _SIZED = ['fontSize', 'paddingLeft']

const _plain = (text: string) => text.replace(/[&<>"]/g, (it) => `&#${it.charCodeAt(0)};`)

const _css = (style: Record<string, any>) => Object.entries(style).filter(([, value]) => value !== undefined).map(([name, value]) => `${name.replace(/[A-Z]/g, (it) => `-${it.toLowerCase()}`)}:${value}${_SIZED.includes(name) ? 'px' : ''}`).join(';')

const _held = (value: unknown) => `data-ai-ax="${_plain(JSON.stringify(value))}"`

const _spans = ({ spans }: Line) => spans.map(({ text, marks }) => {
        const [css, inner] = [_plain(_css(cssOf(marks))), _plain(text)]
        if (marks.link) return `<a href="${_plain(marks.link)}">${inner}</a>`
        return css ? `<span style="${css}">${inner}</span>` : inner
}).join('')

const _line = (line: Line, at: number, all: Line[]) => {
        const [tag, list] = [_TAGS[line.block.heading] ?? 'p', _LISTS[line.block.list]]
        const body = `<${list ? 'li' : tag} style="${_plain(_css({ whiteSpace: 'pre-wrap', ...blockCss(line.block) }))}">${_spans(line) || '<br>'}</${list ? 'li' : tag}>`
        const [isFirst, isLast] = [-1, 1].map((by) => all[at + by]?.block.list !== line.block.list)
        return list ? `${isFirst ? `<${list}>` : ''}${body}${isLast ? `</${list}>` : ''}` : body
}

export const slicedOf = (text: string, marks: Mark[], start: number, stop: number) => ({
        text: text.slice(start, stop),
        marks: marks.map(([from, to, ...rest]): Mark => [Math.max(0, from - start), Math.min(to, stop) - start, ...rest]).filter(([from, to]) => from < to),
})

export const htmlOf = (text: string, marks: Mark[]) => `<div ${_held({ text, marks })}>${linesOf(text, marks).map(_line).join('')}</div>`

export const tableOf = (rows: any[][], looks: any[][]) => {
        const held: Record<string, { style: Record<string, string>; marks: Mark[] }> = {}
        looks.forEach(([row, col, ...rest]) => {
                const cell = (held[`${row}/${col}`] ??= { style: {}, marks: [] })
                if (rest.length === 4) cell.marks.push(rest as unknown as Mark)
                else cell.style[rest[0] === 'fill' ? 'backgroundColor' : 'textAlign'] = rest[1]
        })
        const cell = (value: any, spot: string) => {
                const { style, marks } = held[spot] ?? { style: {}, marks: [] }
                return `<td style="${_plain(_css({ whiteSpace: 'pre-wrap', ...style }))}">${linesOf(String(value ?? ''), marks).map(_spans).join('<br>')}</td>`
        }
        return `<table ${_held(looks)}><tbody>${rows.map((row, at) => `<tr>${row.map((value, col) => cell(value, `${at}/${col}`)).join('')}</tr>`).join('')}</tbody></table>`
}
