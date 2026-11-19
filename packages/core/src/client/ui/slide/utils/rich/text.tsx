import { useEffect, useRef, useState } from 'react'
import { snapshot } from './frag'
import { markStyle, paraStyle } from './schema'
import { createEditor } from './editor'
import type { History } from './editor'
import { linkProps } from './utils/link'
import type * as Y from 'yjs'
const useParas = (frag?: Y.XmlFragment | null) => {
        const [, set] = useState(0)
        useEffect(() => {
                if (!frag) return
                const bump = () => set((x) => x + 1)
                frag.observeDeep(bump)
                return () => frag.unobserveDeep(bump)
        }, [frag])
        return snapshot(frag)
}
export const TextView = ({ frag, className = '', placeholder = '' }: { frag?: Y.XmlFragment | null; className?: string; placeholder?: string }) => {
        const paras = useParas(frag)
        const empty = paras.every((p) => p.runs.every((r) => !r.text))
        const purple = (paras[0]?.attrs.heading ?? '標準テキスト') !== '標準テキスト'
        if (empty && placeholder)
                return (
                        <span data-body className={'block ' + className} style={paraStyle(paras[0]?.attrs ?? {}) as any}>
                                <span className={purple ? 'text-[#7d88c9]' : 'text-[#9a9da1]'}>{placeholder}</span>
                        </span>
                )
        return (
                <div data-body data-rich className={className}>
                        {paras.map((p, i) => (
                                <p key={i} {...(p.attrs.list ? { 'data-list': p.attrs.list } : {})} style={paraStyle(p.attrs) as any}>
                                        {p.runs.map((r, j) =>
                                                r.marks.link ? (
                                                        <a key={j} {...linkProps(r.marks.link.href)} className="cursor-pointer text-[#00657f] underline" style={markStyle(r.marks) as any}>
                                                                {r.text}
                                                        </a>
                                                ) : (
                                                        <span key={j} style={markStyle(r.marks) as any}>
                                                                {r.text}
                                                        </span>
                                                ),
                                        )}
                                        {p.runs.every((r) => !r.text) && <br />}
                                </p>
                        ))}
                </div>
        )
}
export const TextEditor = ({ frag, className = '', onState, history }: { frag: Y.XmlFragment; className?: string; onState: (v: Record<string, any>) => void; history?: History }) => {
        const host = useRef<HTMLDivElement>(null)
        useEffect(() => {
                if (!host.current) return
                const editor = createEditor(host.current, frag, onState, history)
                return editor.destroy
        }, [frag])
        return <div ref={host} data-body data-rich className={'w-full cursor-text ' + className} onClick={(e) => e.stopPropagation()} />
}
