import { useEffect, useRef } from 'react'
import { setAtom, useClient } from '../../utils/react'
import { useWidth } from '../../utils/width'
import { Icon } from '../../utils/atoms'
import { watchDeselect } from '../utils/gesture/deselect'
import { setRotated } from '../utils/gesture/guide'
import { fitCount } from '../utils/layout'
import { maxShown, pageFont, pageWidth } from '../const'
import { editAtom } from '../atoms'
import { closeIcon } from '../icons'
import { PageContext } from './context'
import type { ReactNode } from 'react'
import type { PageEntry } from '../types'
export const sortPages = (list: PageEntry[], order: string): PageEntry[] => {
        const tree = [...list].sort((a, b) => (a.parent ?? '').localeCompare(b.parent ?? '') || a.pos - b.pos)
        if (order === 'updated') return [...list].sort((a, b) => (b.at ?? 0) - (a.at ?? 0))
        if (order === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name))
        if (order === 'reverse') return tree.reverse()
        return tree
}
export const shownPages = (all: PageEntry[], pick: string, order: string): PageEntry[] => {
        const alive = all.filter((p) => !p.trashed)
        if (pick) return alive.filter((p) => p.id === pick)
        return sortPages(alive, order)
}
import type { Scope } from './context'
export const createBoard = (scope: Scope, parts: any) => {
        const { ai, m } = scope
        const Deselect = () => {
                useEffect(
                        () =>
                                watchDeselect(
                                        () => !!ai.selected,
                                        () => (setAtom(editAtom, ''), void ai.set_select({ id: '' })),
                                ),
                        [],
                )
                return null
        }
        const ReadPage = ({ pid, cols = 12, head }: { pid: string; cols?: number; head?: ReactNode }) => {
                const secs = (useClient(ai), m.sections(pid))
                return (
                        <PageContext.Provider value={pid}>
                                {head}
                                {secs.map((s) => (
                                        <parts.ReadSection key={s.id} s={s} cols={cols} />
                                ))}
                        </PageContext.Provider>
                )
        }
        const PageCard = ({ p, width, zoom, head, live, cols }: { p: PageEntry; width: number; zoom: number; head?: (p: PageEntry) => ReactNode; live: boolean; cols: number }) => {
                const { page, theme, font } = useClient(ai)
                const secs = m.sections(p.id)
                const sp = cols < 12
                const activate = (e: any) => {
                        if (page === p.id) return
                        if (e.target?.closest?.('button, a, input, [contenteditable]')) return
                        void ai.set_page({ id: p.id })
                }
                return (
                        <PageContext.Provider value={p.id}>
                                <div data-page={p.id} className="shrink-0" style={{ width }} onClickCapture={live ? activate : undefined}>
                                        <div className={'flex flex-col bg-white md:rounded-[12px] md:border ' + (page === p.id && live ? 'md:border-[#4185f4]' : 'md:border-[#D9D9D9]')} style={{ zoom, width: pageWidth, ...pageFont(theme, font) }}>
                                                {head?.(p)}
                                                {secs.map((s) => (live ? <parts.SectionView key={s.id} s={s} cols={cols} sp={sp} bar={sp} /> : <parts.ReadSection key={s.id} s={s} cols={cols} />))}
                                                {secs.length === 0 && <div className="flex h-40 items-center justify-center text-[14px] text-mute">行を追加して内容を作成します</div>}
                                        </div>
                                </div>
                        </PageContext.Provider>
                )
        }
        const Board = ({ head, live = true, only, filter }: { head?: (p: PageEntry) => ReactNode; live?: boolean; only?: string; filter?: (p: PageEntry) => boolean }) => {
                const { pick, order, cols } = useClient(ai)
                const list = shownPages(m.pages(), only || pick, order).filter(filter ?? (() => true))
                const { ref, w } = useWidth()
                const n = only || pick ? 1 : Math.max(1, Math.min(fitCount(w, maxShown), list.length))
                const gap = 16
                const colW = w > 0 ? (w - gap * (n - 1)) / n : pageWidth
                const zoom = Math.min(1, colW / pageWidth)
                return (
                        <div ref={ref} className="mt-3 flex gap-4 overflow-x-auto pb-24 md:mt-5" style={{ gap }}>
                                {list.map((p) => (
                                        <PageCard key={p.id} p={p} width={colW} zoom={zoom} head={head} live={live} cols={only ? 12 : cols || 12} />
                                ))}
                        </div>
                )
        }
        const ZoomView = ({ head }: { head?: ReactNode }) => {
                const zoom = useClient(ai).zoom
                const secs = (useClient(ai), m.sections())
                const scroller = useRef<HTMLDivElement>(null)
                const s = secs.find((q) => q.id === zoom)
                useEffect(() => {
                        setRotated(!!zoom && !!s)
                        if (zoom) void ai.set_select({ id: '' })
                        return () => void setRotated(false)
                }, [zoom, !s])
                useEffect(() => {
                        if (zoom && !s) void ai.set_zoom({ id: '' })
                }, [zoom, !s])
                useEffect(() => {
                        const node = scroller.current?.querySelector(`[data-sec="${zoom}"]`) as HTMLElement | null
                        if (node) scroller.current!.scrollTop = node.offsetTop
                }, [zoom, !s])
                if (!s) return null
                return (
                        <div data-zoom className="fixed inset-0 z-40 overflow-hidden bg-[#f2f2f2]">
                                <div ref={scroller} className="overflow-y-auto" style={{ width: window.innerHeight, height: window.innerWidth, transform: `translateX(${window.innerWidth}px) rotate(90deg)`, transformOrigin: 'top left' }}>
                                        <div className="flex min-h-full flex-col bg-white">
                                                {head}
                                                {secs.map((q) => (
                                                        <parts.SectionView key={q.id} s={q} cols={12} sp bar />
                                                ))}
                                        </div>
                                </div>
                                <div className="fixed right-3 top-3 z-10 flex gap-2">
                                        <button title="閉じる" className="flex size-10 items-center justify-center rounded-full bg-white text-[#3c4043] shadow-[0_1px_5px_rgba(0,0,0,0.3)]" onClick={() => void ai.set_zoom({ id: '' })}>
                                                <Icon name={closeIcon} size={22} />
                                        </button>
                                </div>
                        </div>
                )
        }
        return { Deselect, ReadPage, PageCard, Board, ZoomView }
}
