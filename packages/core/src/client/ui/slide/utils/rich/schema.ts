import { Schema } from 'prosemirror-model'
import { linkProps } from './utils/link'
export const headings = ['標準テキスト', '題名', '見出し', '小見出し', '文字サイズ小']
export const headingSizes: Record<string, number> = { 標準テキスト: 16, 題名: 32, 見出し: 24, 小見出し: 20, 文字サイズ小: 14 }
export const paraStyle = (attrs: Record<string, any>): Record<string, any> => ({
        fontSize: headingSizes[attrs.heading ?? '標準テキスト'] ?? 16,
        textAlign: attrs.align ?? undefined,
        lineHeight: attrs.spacing ?? undefined,
        paddingLeft: attrs.indent ? attrs.indent * 16 : undefined,
        marginTop: attrs.before ? `${attrs.before}pt` : undefined,
        marginBottom: attrs.after ? `${attrs.after}pt` : undefined,
})
export const markStyle = (marks: Record<string, any>): Record<string, any> => ({
        fontWeight: marks.bold ? 700 : undefined,
        fontStyle: marks.italic ? 'italic' : undefined,
        textDecorationLine: [marks.underline && 'underline', marks.strike && 'line-through'].filter(Boolean).join(' ') || undefined,
        fontFamily: marks.code ? 'monospace' : marks.font?.value,
        fontSize: marks.size?.value,
        color: marks.color?.value,
        background: marks.highlight?.value,
})
const px = new Set(['fontSize', 'paddingLeft'])
const css = (o: Record<string, any>): string =>
        Object.entries(o)
                .filter(([, v]) => v !== undefined)
                .map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}:${typeof v === 'number' && px.has(k) ? `${v}px` : v}`)
                .join(';')
const span = (style: Record<string, any>): any => ['span', { style: css(style) }, 0]
export const schema = new Schema({
        nodes: {
                doc: { content: 'paragraph+' },
                paragraph: {
                        content: 'text*',
                        attrs: { heading: { default: '標準テキスト' }, align: { default: null }, indent: { default: 0 }, list: { default: null }, spacing: { default: null }, before: { default: null }, after: { default: null } },
                        parseDOM: [{ tag: 'p' }],
                        toDOM: (node: any) => ['p', { style: css(paraStyle(node.attrs)), ...(node.attrs.list ? { 'data-list': node.attrs.list } : {}) }, 0],
                },
                text: {},
        },
        marks: {
                bold: { parseDOM: [{ tag: 'b' }, { tag: 'strong' }], toDOM: () => span({ fontWeight: 700 }) },
                italic: { parseDOM: [{ tag: 'i' }, { tag: 'em' }], toDOM: () => span({ fontStyle: 'italic' }) },
                underline: { parseDOM: [{ tag: 'u' }], toDOM: () => span({ textDecorationLine: 'underline' }) },
                strike: { parseDOM: [{ tag: 's' }, { tag: 'del' }], toDOM: () => span({ textDecorationLine: 'line-through' }) },
                code: { parseDOM: [{ tag: 'code' }], toDOM: () => span({ fontFamily: 'monospace' }) },
                color: { attrs: { value: {} }, toDOM: (m: any) => span({ color: m.attrs.value }) },
                highlight: { attrs: { value: {} }, toDOM: (m: any) => span({ background: m.attrs.value }) },
                font: { attrs: { value: {} }, toDOM: (m: any) => span({ fontFamily: m.attrs.value }) },
                size: { attrs: { value: {} }, toDOM: (m: any) => span({ fontSize: m.attrs.value }) },
                link: { attrs: { href: {} }, inclusive: false, parseDOM: [{ tag: 'a[href]', getAttrs: (d: any) => ({ href: d.getAttribute('href') }) }], toDOM: (m: any) => ['a', { ...linkProps(m.attrs.href), style: 'color:#00657f;text-decoration:underline' }, 0] },
        },
})
