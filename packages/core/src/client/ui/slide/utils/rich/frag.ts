import * as Y from 'yjs'
export interface Run {
        text: string
        marks: Record<string, any>
}
export interface Para {
        attrs: Record<string, any>
        runs: Run[]
}
const MARKS = ['bold', 'italic', 'underline', 'strike', 'code', 'color', 'highlight', 'font', 'size', 'link']
const texts = (el: Y.XmlElement): Y.XmlText[] => el.toArray().filter((c): c is Y.XmlText => c instanceof Y.XmlText)
const paras = (frag: Y.XmlFragment): Y.XmlElement[] => frag.toArray().filter((c): c is Y.XmlElement => c instanceof Y.XmlElement)
const para = (attrs: Record<string, any> = {}, text = ''): Y.XmlElement => {
        const el = new Y.XmlElement('paragraph')
        Object.entries({ heading: '標準テキスト', indent: 0, ...attrs }).forEach(([k, v]) => v !== undefined && v !== null && el.setAttribute(k, v as any))
        if (!text) return el
        const t = new Y.XmlText()
        t.insert(0, text)
        el.insert(0, [t])
        return el
}
export const canon = (frag: Y.XmlFragment) =>
        frag.doc?.transact(() => {
                paras(frag).forEach((el) => {
                        if (el.getAttribute('heading') === undefined) el.setAttribute('heading', '標準テキスト')
                        if (el.getAttribute('indent') === undefined) el.setAttribute('indent', 0 as any)
                        for (let i = el.length - 1; i >= 0; i--) if (el.get(i) instanceof Y.XmlText && (el.get(i) as Y.XmlText).length === 0) el.delete(i)
                })
        }, 'canon')
export const build = (text = '', attrs: Record<string, any> = {}): Y.XmlFragment => {
        const frag = new Y.XmlFragment()
        frag.insert(0, text.split('\n').map((line) => para(attrs, line)))
        return frag
}
export const fill = (frag: Y.XmlFragment, text: string) => {
        const attrs = paras(frag)[0]?.getAttributes() ?? {}
        if (frag.length) frag.delete(0, frag.length)
        frag.insert(0, text.split('\n').map((line) => para(attrs, line)))
}
export const snapshot = (frag?: Y.XmlFragment | null): Para[] => {
        if (!frag) return []
        return paras(frag).map((el) => ({ attrs: el.getAttributes(), runs: texts(el).flatMap((t) => t.toDelta().map((d: any) => ({ text: String(d.insert ?? ''), marks: d.attributes ?? {} }))) }))
}
export const revive = (data: Para[]): Y.XmlFragment => {
        const frag = new Y.XmlFragment()
        const els = data.map((p) => {
                const el = para(p.attrs)
                const t = new Y.XmlText()
                let at = 0
                p.runs.forEach((r) => {
                        if (!r.text) return
                        t.insert(at, r.text, Object.keys(r.marks).length ? r.marks : undefined)
                        at += r.text.length
                })
                el.insert(0, [t])
                return el
        })
        frag.insert(0, els)
        return frag
}
export const plain = (frag?: Y.XmlFragment | null): string => snapshot(frag).map((p) => p.runs.map((r) => r.text).join('')).join('\n')
export const append = (frag: Y.XmlFragment, text: string) => {
        const last = paras(frag).at(-1)
        if (!last) return void frag.insert(frag.length, [para({}, text)])
        const t = texts(last).at(-1)
        if (t) return void t.insert(t.length, text)
        const fresh = new Y.XmlText()
        fresh.insert(0, text)
        last.insert(last.length, [fresh])
}
export const formatText = (frag: Y.XmlFragment, start: number, end: number, mark: Record<string, any>) => {
        let base = 0
        paras(frag).forEach((el) => {
                texts(el).forEach((t) => {
                        const s = Math.max(start - base, 0)
                        const e = Math.min(end - base, t.length)
                        if (e > s) t.format(s, e - s, mark)
                        base += t.length
                })
                base += 1
        })
}
export const hasMark = (frag: Y.XmlFragment, start: number, end: number, name: string): boolean => {
        let base = 0
        let ok = true
        snapshot(frag).forEach((p) => {
                p.runs.forEach((r) => {
                        const s = Math.max(start - base, 0)
                        const e = Math.min(end - base, r.text.length)
                        if (e > s && !r.marks[name]) ok = false
                        base += r.text.length
                })
                base += 1
        })
        return ok
}
export const clearMarks = (frag: Y.XmlFragment, start: number, end: number) => formatText(frag, start, end, Object.fromEntries(MARKS.map((m) => [m, null])))
export const setPara = (frag: Y.XmlFragment, patch: Record<string, any>) => paras(frag).forEach((el) => Object.entries(patch).forEach(([k, v]) => (v === null || v === undefined ? el.removeAttribute(k) : el.setAttribute(k, v as any))))
export const togglePara = (frag: Y.XmlFragment, key: string, value: any) => {
        const all = paras(frag).every((el) => el.getAttribute(key) === value)
        setPara(frag, { [key]: all ? null : value })
}
export const indentPara = (frag: Y.XmlFragment, delta: number) => {
        paras(frag).forEach((el) => {
                const next = Math.max(0, Math.min(5, Number(el.getAttribute('indent') ?? 0) + delta))
                el.setAttribute('indent', next as any)
        })
}
