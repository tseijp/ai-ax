import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { setAtom } from '../../utils/react'
import { TextEditor, TextView } from '../utils/rich/text'
import { richAtom } from '../atoms'
import { ctx } from '../utils/context'
import { prev, stop } from '../../utils/atoms'
export const useFrag = (path: string) => {
        const [, bump] = useState(0)
        useEffect(() => {
                const ob = (e: any) => e.keysChanged.has(ctx.m.richPath(path)) && bump((x: number) => x + 1)
                ctx.ai.data().observe(ob)
                return () => ctx.ai.data().unobserve(ob)
        }, [path])
        return ctx.m.rich(path)
}
export const Rich = ({ path, className = 'block w-full', placeholder = 'クリックしてテキストを編集' }: { path: string; className?: string; placeholder?: string }) => <TextView frag={useFrag(path)} className={className} placeholder={placeholder} />
export const RichEdit = ({ path }: { path: string }) => {
        const frag = useFrag(path)
        useEffect(() => {
                if (!frag) ctx.m.richEnsure(path)
        }, [frag, path])
        if (!frag) return null
        return <TextEditor frag={frag} onState={(s) => setAtom(richAtom, s)} history={{ undo: () => ctx.ai.history().undo(), redo: () => ctx.ai.history().redo(), track: (origin: any) => ctx.ai.history().trackedOrigins.add(origin) }} />
}
export const Float = ({ anchor, children }: { anchor: any; children: any }) => {
        const ref = useRef<HTMLDivElement>(null)
        useEffect(() => {
                const update = () => {
                        const a = anchor.current
                        const el = ref.current
                        if (!a || !el) return
                        const r = a.getBoundingClientRect()
                        const left = Math.max(8, Math.min(r.left, window.innerWidth - el.offsetWidth - 12))
                        el.style.top = `${r.top - 13}px`
                        el.style.left = `${left}px`
                }
                update()
                const ro = new ResizeObserver(update)
                if (ref.current) ro.observe(ref.current)
                window.addEventListener('scroll', update, true)
                window.addEventListener('resize', update)
                return () => {
                        ro.disconnect()
                        window.removeEventListener('scroll', update, true)
                        window.removeEventListener('resize', update)
                }
        }, [anchor])
        const keepFocus = (e: any) => {
                const t = e.target as HTMLElement
                if (t.closest('input, textarea, [contenteditable]')) return
                prev(e)
        }
        return createPortal(
                <div ref={ref} data-keep-select="" className="fixed z-50 -translate-y-full" style={{ top: -9999, left: 0 }} onClick={stop} onPointerDownCapture={keepFocus}>
                        {children}
                </div>,
                document.body,
        )
}
