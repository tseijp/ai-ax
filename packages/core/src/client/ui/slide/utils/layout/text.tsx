import type * as Rich from '../../utils/rich'
import type { Model } from './model'
const toggles = ['bold', 'italic', 'underline', 'strike', 'code']
const valued = ['color', 'font', 'size', 'highlight']
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)))
export const createText = (m: Model, rich: typeof Rich) => {
        const { live, append, clearMarks, fill, formatText, hasMark, indentPara, plain, setPara, togglePara } = rich
        const { ai, target, miss, richEnsure, touch } = m
        const setFormat = ({ id, prop, value }: { id?: string; prop: string; value?: string | number }): string => {
                const t = target(id)
                if (!t) return miss(id)
                if (t.value.kind !== 'text') return prop === 'align' ? ((ai[t.path] = { ...t.value, align: value }), `align: ${value}`) : `not a text: ${prop}`
                const run = live()
                if (run) return (run('format', { prop, value }), `${prop}: ${value ?? 'toggled'}`)
                const frag = richEnsure(t.path)
                const range = ai.range ?? { start: 0, end: plain(frag).length }
                ai.tx(() => {
                        if (toggles.includes(prop)) formatText(frag, range.start, range.end, { [prop]: hasMark(frag, range.start, range.end, prop) ? null : {} })
                        if (valued.includes(prop)) formatText(frag, range.start, range.end, { [prop]: value == null ? null : { value } })
                        if (prop === 'heading' || prop === 'align' || prop === 'spacing') setPara(frag, { [prop]: value ?? null })
                        if (prop === 'before' || prop === 'after') setPara(frag, { [prop]: value || null })
                        if (prop === 'list') togglePara(frag, 'list', value)
                        if (prop === 'indent') indentPara(frag, Number(value ?? 1))
                        if (prop === 'clear') clearMarks(frag, range.start, range.end)
                        touch()
                })
                return `${prop}: ${value ?? 'toggled'} (range ${range.start}-${range.end})`
        }
        const insertLink = ({ id, url, text }: { id?: string; url: string; text?: string }): string => {
                const t = target(id)
                if (!t) return miss(id)
                ai.tx(() => {
                        if (t.value.kind !== 'text') ai[t.path] = { ...t.value, href: url }
                        const run = t.value.kind === 'text' ? live() : null
                        if (run) run('link', { url, text })
                        if (t.value.kind === 'text' && !run) {
                                const frag = richEnsure(t.path)
                                const range = ai.range ?? { start: 0, end: plain(frag).length }
                                formatText(frag, range.start, range.end, { link: url ? { href: url } : null })
                        }
                        ai.formatMenu = ''
                        touch()
                })
                return url === '' ? 'link removed' : `link: ${url}`
        }
        const insertText = ({ id, text }: { id?: string; text: string }): string => {
                const t = target(id)
                if (!t) return miss(id)
                if (t.value.kind !== 'text') return 'not a text'
                const run = live()
                if (run) run('insert', { text })
                if (!run) append(richEnsure(t.path), text)
                touch()
                return `inserted: ${text}`
        }
        const setText = ({ id, text }: { id?: string; text: string }): string => {
                const t = target(id)
                if (!t?.value) return miss(id)
                if (t.value.kind === 'text') ai.tx(() => (fill(richEnsure(t.path), text), touch()))
                if (t.value.kind !== 'text') ai.tx(() => ((ai[t.path] = { ...t.value, text }), touch()))
                return `text: ${text}`
        }
        const setRange = ({ id, start, end }: { id?: string; start?: number; end?: number }): string => {
                if (id && !target(id)) return `not found: ${id}`
                if (start === undefined || end === undefined || end <= start) return ((ai.range = null), 'range cleared')
                ai.range = { start, end }
                return `range: ${start}-${end}`
        }
        const setSize = ({ id, width, height }: { id?: string; width?: number; height?: number }): string => {
                const t = target(id)
                if (!t) return miss(id)
                const span = width === undefined ? undefined : clamp(width, 1, 12)
                const value: any = { ...t.value, ...(span !== undefined ? { span } : {}), ...(height !== undefined ? { height } : {}) }
                if (span !== undefined) delete value.width
                ai.tx(() => ((ai[t.path] = value), touch()))
                return `size: ${span ?? value.span ?? 'auto'} cols x ${height ?? t.value.height ?? 'auto'}`
        }
        const setItem = ({ id, patch }: { id?: string; patch: any }): string => {
                const t = target(id)
                if (!t) return miss(id)
                ai.tx(() => ((ai[t.path] = { ...t.value, ...patch }), (ai.formatMenu = ''), touch()))
                return `patched: ${Object.keys(patch ?? {}).join(', ')}`
        }
        return { setFormat, insertLink, insertText, setText, setRange, setSize, setItem }
}
