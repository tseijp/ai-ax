import { useEffect, useRef } from 'react'
import { setAtom } from '../../utils/atom'
import { useClient } from '../../utils/client'
import { Frame, useWidth } from '../../utils/width'
import { Icon } from '../../utils/atoms'
import { watchDeselect } from '../utils/gesture/deselect'
import { setRotated } from '../utils/gesture/guide'
import { TRACKS, emptyPageLabel, pageFont } from '../const'
import { editAtom } from '../atoms'
import { closeIcon } from '../utils/icons'
import { PageContext, RowContext } from './context'
import type { ReactNode } from 'react'
import type { PageEntry } from '../types'
import type { Scope } from './context'
import { fitCount, pageWidth, widthOf } from '../utils/layout/utils/frame'
export interface Card {
        p: PageEntry
        row: string
}
export const sortPages = (list: PageEntry[], order: string): PageEntry[] => {
        const tree = [...list].sort((a, b) => (a.parent ?? '').localeCompare(b.parent ?? '') || a.pos - b.pos)
        if (order === 'updated') return [...list].sort((a, b) => (b.at ?? 0) - (a.at ?? 0))
        if (order === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name))
        if (order === 'reverse') return tree.reverse()
        return tree
}
export const sortRows = <T extends { name: string }>(list: T[], order: string): T[] => {
        if (order === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name))
        if (order === 'reverse') return [...list].reverse()
        return list
}
export const shownPages = (all: PageEntry[], pick: string, order: string): PageEntry[] => {
        const alive = all.filter((p) => !p.trashed)
        if (pick) return alive.filter((p) => p.id === pick)
        return sortPages(alive, order)
}
export const createBoard = (scope: Scope, parts: any) => {
        const { ai, m, input } = scope
        const rowsOf = (pid: string) => input.rows?.(pid) ?? []
        const cardsOf = (pages: PageEntry[], pick: string, row: string, order = 'tree'): Card[] => {
                if (!pick) return pages.map((p) => ({ p, row: rowsOf(p.id)[0]?.id ?? '' }))
                const p = pages.find((x) => x.id === pick)
                if (!p) return []
                const rows = rowsOf(p.id)
                if (row && rows.some((r) => r.id === row)) return [{ p, row }]
                if (rows.length === 0) return [{ p, row: '' }]
                return sortRows(rows, order).map((r) => ({ p, row: r.id }))
        }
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
        const ReadPage = ({ pid, row = '', cols = 12, head }: { pid: string; row?: string; cols?: number; head?: ReactNode }) => {
                const secs = (useClient(ai), m.sections(pid))
                return (
                        <PageContext.Provider value={pid}>
                                <RowContext.Provider value={row}>
                                        {head}
                                        {secs.map((s) => (
                                                <parts.ReadSection key={s.id} s={s} cols={cols} />
                                        ))}
                                </RowContext.Provider>
                        </PageContext.Provider>
                )
        }
        const PageCard = ({ p, row = '', width, head, live, cols, narrow, select }: { p: PageEntry; row?: string; width: number; head?: (p: PageEntry, cols: number) => ReactNode; live: boolean; cols: number; narrow?: boolean; select?: boolean }) => {
                const { page, theme, font } = useClient(ai)
                const secs = m.sections(p.id)
                const sp = cols < TRACKS
                const activate = (e: any) => {
                        if (e.target?.closest?.('button, a, input, [contenteditable]')) return
                        if (narrow) return (e.stopPropagation(), input.onRow?.(p.id, row))
                        if (select) return (e.stopPropagation(), void ai.pick_page({ id: p.id }))
                        if (page !== p.id) void ai.set_page({ id: p.id })
                }
                return (
                        <PageContext.Provider value={p.id}>
                                <RowContext.Provider value={row}>
                                        <div data-page={p.id} data-row={row} className="shrink-0" style={{ width }} onClickCapture={live ? activate : undefined}>
                                                <Frame width={widthOf(cols)} cls={'flex flex-col bg-white md:rounded-[12px] md:border ' + (page === p.id && live && !narrow ? 'md:border-[#4185f4]' : 'md:border-[#D9D9D9]')} style={pageFont(theme, font)}>
                                                        {head?.(p, cols)}
                                                        {secs.map((s) => (live ? <parts.SectionView key={s.id} s={s} cols={cols} sp={sp} bar={sp} /> : <parts.ReadSection key={s.id} s={s} cols={cols} />))}
                                                        {secs.length === 0 && <div className="flex h-40 items-center justify-center text-[14px] text-mute">{emptyPageLabel}</div>}
                                                </Frame>
                                        </div>
                                </RowContext.Provider>
                        </PageContext.Provider>
                )
        }
        const Board = ({ head, live = true, filter }: { head?: (p: PageEntry, cols: number) => ReactNode; live?: boolean; filter?: (p: PageEntry) => boolean }) => {
                const { pick, order, cols, row } = useClient(ai)
                const pages = shownPages(m.pages(), pick, order).filter(filter ?? (() => true))
                const cards = cardsOf(pages, pick, row ?? '', order)
                const { ref, w } = useWidth()
                const n = cards.length <= 1 ? 1 : Math.max(1, Math.min(fitCount(w), cards.length))
                const gap = 16
                const colW = w > 0 ? (w - gap * (n - 1)) / n : pageWidth
                const narrow = !!pick && cards.length > 1
                const select = !pick && cards.length > 1
                return (
                        <div ref={ref} className="mt-3 flex gap-4 overflow-x-auto pb-24 md:mt-5" style={{ gap }}>
                                {cards.map((c) => (
                                        <PageCard key={`${c.p.id}:${c.row}`} p={c.p} row={c.row} width={colW} head={head} live={live} cols={cols || TRACKS} narrow={narrow} select={select} />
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
        return { Deselect, ReadPage, PageCard, Board, ZoomView, rowsOf, cardsOf }
}
