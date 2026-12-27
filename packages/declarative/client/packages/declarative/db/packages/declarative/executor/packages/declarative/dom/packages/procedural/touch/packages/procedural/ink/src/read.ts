import { createStyle, isBlock, isCell } from './style.ts'
import type { Mark } from './line.ts'
import type { Ink } from './style.ts'

interface Row {
        text: string
        marks: Mark[]
        block: Ink
}

export interface Rich {
        text: string
        marks: Mark[]
}

const _LOST = /^(STYLE|SCRIPT|TITLE|META|HEAD|TEMPLATE|NOSCRIPT)$/

const _WRAP = /([\u3000-\u9fff\uff00-\uffef])[ \t\r]*\n\s*(?=[\u3000-\u9fff\uff00-\uffef])/g

const _TAIL = 'Apple-interchange-newline'

const _fresh = (): Row => ({ text: '', marks: [], block: {} })

const _marked = (row: Row, ink: Ink, start: number) => Object.entries(ink).filter(([name, value]) => value && !(ink.link && ['color', 'underline'].includes(name))).forEach(([name, value]) => {
        const near = row.marks.find((mark) => mark[1] === start && mark[2] === name && mark[3] === value)
        if (near) near[1] = row.text.length
        else row.marks.push([start, row.text.length, name, value])
})

const _wholeOf = (rows: Row[]) => rows.reduce<Rich>((sum, { text, marks, block }, at) => {
        const [from, line] = [sum.text.length + Number(at > 0), text.trimEnd()]
        const lines = Object.entries(block).filter(([, value]) => value).map(([name, value]): Mark => [from, from + Math.max(1, line.length), name, value])
        const inks = marks.map(([start, stop, ...rest]): Mark => [from + start, from + Math.min(stop, line.length), ...rest]).filter(([start, stop]) => start < stop)
        return { text: `${sum.text}${at > 0 ? '\n' : ''}${line}`, marks: [...sum.marks, ...lines, ...inks] }
}, { text: '', marks: [] })

export const createReader = (html: string) => {
        const _doc = new DOMParser().parseFromString(html, 'text/html')
        const _style = createStyle(_doc)
        const _rowsOf = (root: HTMLElement) => {
                const _rows = [_fresh()]
                const _turn = () => void _rows.push(_fresh())
                const _edge = () => void (_rows[_rows.length - 1].text !== '' && _turn())
                const _put = (data: string, ink: Ink, block: Ink) => {
                        const _row = _rows[_rows.length - 1]
                        const _start = _row.text.length
                        Object.assign(_row, { text: _row.text + data.replace(/\u00a0/g, ' '), block })
                        if (_row.text.length > _start) _marked(_row, ink, _start)
                }
                const _say = (data: string, ink: Ink, block: Ink, isPre: boolean) => {
                        if (isPre) return data.split('\n').forEach((line, at) => (at > 0 && _turn(), _put(line, ink, block)))
                        const _text = data.replace(_WRAP, '$1').replace(/[ \t\r\n\f]+/g, ' ')
                        _put(/^$|\s$/.test(_rows[_rows.length - 1].text) ? _text.replace(/^ /, '') : _text, ink, block)
                }
                const _walk = (node: Node, ink: Ink, block: Ink, isPre: boolean) => {
                        const [_el, _isLine] = [node as HTMLElement, isBlock(node)]
                        if (node.nodeType === 3) return _say(node.textContent ?? '', ink, block, isPre)
                        if (node.nodeType !== 1 || _LOST.test(_el.tagName) || _el.className === _TAIL || _style.isSign(_el)) return
                        if (_el.tagName === 'BR') return _turn()
                        if (_isLine) _edge()
                        if (isCell(_el) && _el !== root && _el.previousElementSibling) _put('\t', {}, block)
                        const [_own, _laid, _isKept] = [_style.inkOf(_el, ink), _isLine ? _style.blockOf(_el, block) : block, _style.isPre(_el, isPre)]
                        _el.childNodes.forEach((it) => _walk(it, _own, _laid, _isKept))
                        if (_isLine) _edge()
                }
                _walk(root, {}, {}, false)
                return _rows.length > 1 && _rows[_rows.length - 1].text === '' ? _rows.slice(0, -1) : _rows
        }
        const _tableOf = (table: HTMLTableElement) => {
                const _taken = new Set<string>()
                const _lookOf = (cell: HTMLTableCellElement, at: number, from: number) => {
                        Array.from({ length: cell.rowSpan * cell.colSpan }, (_, nth) => _taken.add(`${at + Math.floor(nth / cell.colSpan)}/${from + (nth % cell.colSpan)}`))
                        return [..._style.cellOf(cell), ..._wholeOf(_rowsOf(cell)).marks].map((look): any[] => [at, from, ...look])
                }
                const _spotOf = (at: number, from: number): number => (_taken.has(`${at}/${from}`) ? _spotOf(at, from + 1) : from)
                return [...table.rows].flatMap((row, at) => [...row.cells].flatMap((cell) => _lookOf(cell, at, _spotOf(at, 0))))
        }
        const _sizeOf = (el: Element | null) => (el?.textContent ?? '').replace(/\s/g, '').length - [...(el?.querySelectorAll('style, script') ?? [])].reduce((sum, it) => sum + (it.textContent ?? '').replace(/\s/g, '').length, 0)
        return {
                body(): Rich {
                        const _own = _doc.querySelector<HTMLElement>('div[data-ai-ax]')
                        return _own ? JSON.parse(_own.dataset.aiAx!) : _wholeOf(_rowsOf(_doc.body))
                },
                table(): any[][] | null {
                        const _found = _doc.querySelector('table')
                        if (!_found || _sizeOf(_found) !== _sizeOf(_doc.body)) return null
                        return _found.dataset.aiAx ? JSON.parse(_found.dataset.aiAx) : _tableOf(_found)
                },
        }
}
