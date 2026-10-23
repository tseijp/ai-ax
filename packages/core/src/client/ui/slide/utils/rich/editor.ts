import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { keymap } from 'prosemirror-keymap'
import { baseKeymap, toggleMark } from 'prosemirror-commands'
import { ySyncPlugin, ySyncPluginKey } from 'y-prosemirror'
import { schema } from './schema'
import { canon } from './frag'
import { attach, detach } from './live'
import type * as Y from 'yjs'
const TOGGLES = ['bold', 'italic', 'underline', 'strike', 'code']
const readOf = (v: EditorView): Record<string, any> => {
        const { state } = v
        const { from, to, empty, $from } = state.selection
        const stored = state.storedMarks ?? $from.marks()
        const has = (name: string) => (empty ? stored.some((m) => m.type.name === name) : state.doc.rangeHasMark(from, to, schema.marks[name]))
        const val = (name: string) => stored.find((m) => m.type.name === name)?.attrs
        const out: Record<string, any> = { ...$from.parent.attrs, text: state.doc.textBetween(from, to, '\n') }
        TOGGLES.forEach((m) => (out[m] = has(m)))
        out.color = val('color')?.value
        out.highlight = val('highlight')?.value
        out.font = val('font')?.value
        out.size = val('size')?.value
        out.href = val('link')?.href
        return out
}
export interface History {
        undo: () => void
        redo: () => void
        track: (origin: any) => void
}
const noHistory: History = { undo: () => {}, redo: () => {}, track: () => {} }
export const createEditor = (host: HTMLElement, frag: Y.XmlFragment, onState: (v: Record<string, any>) => void, history: History = noHistory) => {
        history.track(ySyncPluginKey)
        canon(frag)
        const view: EditorView = new EditorView(host, {
                state: EditorState.create({ schema, plugins: [ySyncPlugin(frag), keymap({ 'Mod-z': () => (history.undo(), true), 'Mod-y': () => (history.redo(), true), 'Mod-Shift-z': () => (history.redo(), true) }), keymap(baseKeymap)] }),
                scrollThreshold: 24,
                scrollMargin: 24,
                dispatchTransaction(tr) {
                        if (frag._item?.deleted) return
                        const v = this as any
                        v.updateState(v.state.apply(tr))
                        onState(readOf(v))
                },
        })
        const mark = (name: string, attrs: Record<string, any> | null) => {
                const { state } = view
                const { from, to, empty } = state.selection
                const type = schema.marks[name]
                if (empty) return void view.dispatch(attrs ? state.tr.addStoredMark(type.create(attrs)) : state.tr.removeStoredMark(type))
                view.dispatch(attrs ? state.tr.addMark(from, to, type.create(attrs)) : state.tr.removeMark(from, to, type))
        }
        const paraSet = (patch: (attrs: Record<string, any>) => Record<string, any>) => {
                const { state } = view
                const { from, to } = state.selection
                const tr = state.tr
                state.doc.nodesBetween(from, to, (node, pos) => {
                        if (node.type.name === 'paragraph') tr.setNodeMarkup(pos, undefined, { ...node.attrs, ...patch(node.attrs) })
                })
                view.dispatch(tr)
        }
        const clear = () => {
                const { state } = view
                const { from, to, empty } = state.selection
                if (empty) return void view.dispatch(state.tr.setStoredMarks([]))
                view.dispatch(state.tr.removeMark(from, to))
        }
        const format = ({ prop, value }: any) => {
                if (TOGGLES.includes(prop)) return void toggleMark(schema.marks[prop])(view.state, view.dispatch)
                if (prop === 'color' || prop === 'font' || prop === 'size' || prop === 'highlight') return void mark(prop, value == null ? null : { value })
                if (prop === 'heading' || prop === 'align' || prop === 'spacing') return void paraSet(() => ({ [prop]: value ?? null }))
                if (prop === 'before' || prop === 'after') return void paraSet(() => ({ [prop]: value || null }))
                if (prop === 'list') return void paraSet((attrs) => ({ list: attrs.list === value ? null : value }))
                if (prop === 'indent') return void paraSet((attrs) => ({ indent: Math.max(0, Math.min(5, Number(attrs.indent ?? 0) + Number(value ?? 1))) }))
                if (prop === 'clear') return void clear()
        }
        const link = ({ url, text }: any) => {
                const { state } = view
                const { from, to } = state.selection
                const type = schema.marks.link
                if (!url) return void view.dispatch(state.tr.removeMark(from, to, type))
                const label = text || state.doc.textBetween(from, to, '\n') || url
                const tr = state.tr.insertText(label, from, to)
                view.dispatch(tr.addMark(from, from + label.length, type.create({ href: url })))
        }
        const exec = (cmd: string, arg?: any): boolean => {
                if (cmd === 'format') format(arg)
                if (cmd === 'link') link(arg)
                if (cmd === 'insert') view.dispatch(view.state.tr.insertText(arg.text))
                view.focus()
                return true
        }
        attach(exec)
        view.dispatch(view.state.tr.setSelection(TextSelection.atEnd(view.state.doc)).scrollIntoView())
        view.focus()
        onState(readOf(view))
        const reveal = () => view.hasFocus() && !host.closest('[data-zoom]') && view.dispatch(view.state.tr.scrollIntoView())
        window.visualViewport?.addEventListener('resize', reveal)
        return { exec, destroy: () => (window.visualViewport?.removeEventListener('resize', reveal), detach(exec), view.destroy()) }
}
