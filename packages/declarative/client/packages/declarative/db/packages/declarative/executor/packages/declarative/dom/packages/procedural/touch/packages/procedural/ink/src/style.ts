export type Ink = Record<string, string>

const _TAGS: Ink = { B: 'bold', STRONG: 'bold', TH: 'bold', I: 'italic', EM: 'italic', U: 'underline', INS: 'underline', S: 'strike', DEL: 'strike', STRIKE: 'strike', CODE: 'code' }

const _HEADINGS: Ink = { H1: 'title', H2: 'heading', H3: 'subheading', H4: 'subheading', H5: 'subheading', H6: 'subheading' }

const _BLOCK = /^(P|DIV|LI|UL|OL|H[1-6]|TR|TABLE|BLOCKQUOTE|PRE|SECTION|ARTICLE|HEADER|FOOTER|DL|DT|DD|HR)$/

const _CELL = /^(TD|TH)$/

const _LINK = /^(https?:|mailto:|tel:)/i

const _ALIGNS = ['center', 'right']

const _WORD = /mso-list:\s*l\d+\s+level(\d)/i

const _SIGN = '[style*="mso-list:Ignore" i]'

const _isFaint = (hex: string) => {
        const parts = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
        const [low, high] = [Math.min(...parts), Math.max(...parts)]
        return high - low < 16 && (high < 68 || low > 224)
}

export const isBlock = (el: Node) => _BLOCK.test(el.nodeName)

export const isCell = (el: Node) => _CELL.test(el.nodeName)

export const createStyle = (doc: Document) => {
        const _pen = document.createElement('canvas').getContext('2d')!
        const _rules = [...doc.styleSheets].flatMap((sheet) => [...sheet.cssRules] as CSSStyleRule[]).filter((rule) => rule.type === 1)
        const _styleOf = (el: HTMLElement) => {
                const _styles = [..._rules.filter((rule) => el.matches(rule.selectorText)).map((rule) => rule.style), el.style]
                return (name: string) => _styles.map((style) => style.getPropertyValue(name)).filter(Boolean).pop() ?? ''
        }
        const _hexOf = (value: string, plain: string) => {
                _pen.fillStyle = plain
                _pen.fillStyle = value || plain
                const _found = String(_pen.fillStyle)
                return _found !== plain && _found.startsWith('#') ? _found : ''
        }
        const _alignOf = (value: string) => _ALIGNS.find((it) => it === value) ?? ''
        return {
                inkOf(el: HTMLElement, ink: Ink): Ink {
                        const [_of, _tag, _href, _next] = [_styleOf(el), _TAGS[el.tagName], el.getAttribute('href') ?? '', { ...ink }]
                        const [_weight, _slant, _color, _fill] = [_of('font-weight'), _of('font-style'), _of('color') || el.getAttribute('color'), _of('background-color')]
                        const _line = _of('text-decoration-line') || _of('text-decoration')
                        if (_tag) _next[_tag] = '1'
                        if (_weight) _next.bold = /^(bold|bolder|[6-9]00)$/.test(_weight) ? '1' : ''
                        if (_slant) _next.italic = _slant === 'normal' ? '' : '1'
                        if (_line.includes('underline')) _next.underline = '1'
                        if (_line.includes('line-through')) _next.strike = '1'
                        if (_color) _next.color = _hexOf(_color, '#000000')
                        if (_isFaint(_next.color ?? '')) _next.color = ''
                        if (_fill && !isBlock(el) && !isCell(el)) _next.fill = _hexOf(_fill, '#ffffff')
                        if (_LINK.test(_href)) _next.link = _href
                        return _next
                },
                blockOf(el: HTMLElement, block: Ink): Ink {
                        const [_align, _tag] = [_styleOf(el)('text-align') || el.getAttribute('align'), el.tagName]
                        const [_laid, _depth] = [_align ? { ...block, align: _alignOf(_align) } : block, _WORD.exec(el.getAttribute('style') ?? '')?.[1]]
                        const _sign = _depth && el.querySelector(_SIGN)?.textContent
                        if (_depth) return { ..._laid, list: /^\s*\w+[.)]/.test(_sign ?? '') ? 'number' : 'bullet', indent: _depth === '1' ? '' : String(Number(_depth) - 1) }
                        if (_HEADINGS[_tag]) return { ..._laid, heading: _HEADINGS[_tag] }
                        if (_tag !== 'UL' && _tag !== 'OL') return _laid
                        return { ..._laid, list: _tag === 'OL' ? 'number' : 'bullet', indent: block.list ? String(Number(block.indent || 0) + 1) : '' }
                },
                cellOf(el: HTMLElement): string[][] {
                        const _of = _styleOf(el)
                        const [_fill, _align] = [_hexOf(_of('background-color') || (el.getAttribute('bgcolor') ?? ''), '#ffffff'), _alignOf(_of('text-align') || (el.getAttribute('align') ?? ''))]
                        return [['fill', _fill], ['align', _align]].filter(([, value]) => value)
                },
                isSign: (el: HTMLElement) => el.matches(_SIGN),
                isPre(el: HTMLElement, isHeld: boolean) {
                        const _space = _styleOf(el)('white-space')
                        return _space ? _space.startsWith('pre') : isHeld || el.tagName === 'PRE'
                },
        }
}
