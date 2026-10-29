import { useEffect, useRef, useState } from 'react'
import { useClient } from '../../utils/client'
import { Icon } from '../../utils/atoms'
import { linkProps } from '../utils/rich/utils/link'
import { snapshot } from '../utils/rich/frag'
import { buttonLook } from '../const'
import { chevronLeft, chevronRight } from '../utils/icons'
import { stop } from '../../utils/atoms'
import type { Scope } from './context'
export const createViews = (scope: Scope, _parts: any) => {
        const { ai, m, usePid } = scope
        const glyphOf = (href?: string) => {
                const m = /https?:\/\/(?:www\.)?([^/]+)/.exec(href ?? '')
                const host = m?.[1] ?? ''
                if (host.includes('x.com') || host.includes('twitter')) return '𝕏'
                if (host.includes('youtube')) return '▶'
                if (host.includes('instagram')) return '◎'
                if (host.includes('facebook')) return 'f'
                return host ? host[0].toUpperCase() : '𝕏'
        }
        const toneColors: Record<string, { bg: string; ink: string; border: string }> = {
                brand: { bg: '#000000', ink: '#ffffff', border: '#000000' },
                black: { bg: '#202124', ink: '#ffffff', border: '#202124' },
                white: { bg: '#ffffff', ink: '#202124', border: '#dadce0' },
                gray: { bg: '#5f6368', ink: '#ffffff', border: '#5f6368' },
        }
        const ButtonView = ({ el, itemKey, editable, pick, live, inverted }: any) => {
                const ref = useRef<HTMLSpanElement>(null)
                const swatch = useClient(ai).swatch
                const align = el.align === 'center' ? 'justify-center' : el.align === 'right' ? 'justify-end' : 'justify-start'
                const btn = el.btn ?? 'fill'
                const commit = () => {
                        if (!ref.current?.isConnected) return
                        const next = ref.current.innerText
                        if (next !== (el.text ?? '')) void ai.set_text({ id: itemKey, text: next })
                }
                if (el.kind === 'social') {
                        const size = ({ 大: 56, 中: 44, 小: 32 } as any)[el.scale ?? '中']
                        const tone = toneColors[el.tone ?? 'brand']
                        const shape = el.shape === 'square' ? 'rounded-none' : el.shape === 'none' ? '' : 'rounded-full'
                        const look = btn === 'fill' && el.shape !== 'none' ? { background: tone.bg, color: tone.ink } : btn === 'outline' && el.shape !== 'none' ? { border: `1px solid ${tone.border}`, color: tone.bg === '#ffffff' ? '#202124' : tone.bg } : { color: tone.bg === '#ffffff' ? '#202124' : tone.bg }
                        const body = (
                                <span data-body className={'flex items-center justify-center leading-none ' + shape} style={{ width: el.shape === 'none' ? undefined : size, height: size, fontSize: size * 0.5, ...look }}>
                                        {glyphOf(el.href)}
                                </span>
                        )
                        return (
                                <div className={'flex w-full items-center gap-2 ' + align} onClick={pick}>
                                        {live ? body : <a {...linkProps(el.href)}>{body}</a>}
                                        {(el.text || editable) && (
                                                <span ref={ref} data-body contentEditable={!!editable} suppressContentEditableWarning className="cursor-text outline-none" onClick={editable ? stop : undefined} onBlur={commit}>
                                                        {el.text}
                                                </span>
                                        )}
                                </div>
                        )
                }
                const inner = (
                        <span data-body className="w-full inline-flex h-10 items-center justify-center rounded-[4px] px-6" style={buttonLook(btn, swatch, inverted)}>
                                <span ref={ref} contentEditable={!!editable} suppressContentEditableWarning className="cursor-text outline-none" onClick={editable ? stop : undefined} onBlur={commit}>
                                        {el.text ?? 'ボタン'}
                                </span>
                        </span>
                )
                return (
                        <div className={'flex w-full ' + align} onClick={pick}>
                                {live ? (
                                        inner
                                ) : (
                                        <a className="w-full" {...linkProps(el.href)}>
                                                {inner}
                                        </a>
                                )}
                        </div>
                )
        }
        const Carousel = ({ el, itemKey, height, pick }: any) => {
                const shown = el.shown ?? 0
                const n = el.images?.length ?? 0
                const arrow = 'absolute top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#202124] opacity-0 shadow-[0_1px_4px_rgba(0,0,0,0.3)] transition-opacity group-hover/car:opacity-100'
                return (
                        <div data-body className={'w-full ' + (pick ? 'cursor-move' : '')} onClick={pick}>
                                <div className="group/car relative w-full overflow-hidden">
                                        <div className="flex transition-transform duration-300" style={{ transform: `translateX(-${shown * 100}%)`, height: height ?? el.height ?? 360 }}>
                                                {(el.images ?? []).map((src: string, i: number) => (
                                                        <img key={i} src={src} draggable={false} className="h-full w-full flex-none object-cover" />
                                                ))}
                                        </div>
                                        {n > 1 && (
                                                <button className={arrow + ' left-3'} onClick={(e) => (stop(e), void ai.set_carousel({ id: itemKey, shown: (shown - 1 + n) % n }))}>
                                                        <Icon name={chevronLeft} size={24} />
                                                </button>
                                        )}
                                        {n > 1 && (
                                                <button className={arrow + ' right-3'} onClick={(e) => (stop(e), void ai.set_carousel({ id: itemKey, shown: (shown + 1) % n }))}>
                                                        <Icon name={chevronRight} size={24} />
                                                </button>
                                        )}
                                </div>
                                <div className="mt-2 flex justify-center gap-2">
                                        {(el.images ?? []).map((_: string, i: number) => (
                                                <button key={i} className={'size-[10px] rounded-full ' + (i === shown ? 'bg-[#3c4043]' : 'bg-[#c7c7c7]')} onClick={(e) => (stop(e), void ai.set_carousel({ id: itemKey, shown: i }))} />
                                        ))}
                                </div>
                        </div>
                )
        }
        const TableView = ({ el, itemKey, live, pick }: any) => {
                const rows: string[][] = el.rows ?? []
                const commit = (r: number, c: number) => (e: any) => {
                        const next = e.currentTarget.innerText
                        if (next !== (rows[r]?.[c] ?? '')) void ai.set_table_cell({ id: itemKey, row: r, col: c, value: next })
                }
                return (
                        <table data-body className="w-full border-collapse text-[14px]" onClick={pick}>
                                <tbody>
                                        {rows.map((row, r) => (
                                                <tr key={r} className={el.head && r === 0 ? 'bg-[#f1f1f1] font-bold' : ''}>
                                                        {row.map((v, c) => (
                                                                <td key={c} contentEditable={!!live} suppressContentEditableWarning className="border border-[#d9d9d9] px-2 py-1 outline-none" onClick={live ? stop : undefined} onBlur={live ? commit(r, c) : undefined}>
                                                                        {v}
                                                                </td>
                                                        ))}
                                                </tr>
                                        ))}
                                </tbody>
                        </table>
                )
        }
        const TocView = () => {
                const [, bump] = useState(0)
                useEffect(() => {
                        const cb = () => bump((x) => x + 1)
                        ai.data().observeDeep(cb)
                        return () => ai.data().unobserveDeep(cb)
                }, [])
                const { sections, elements, groupItems, sectionPath, elemPath, itemPath, rich } = m
                const pid = usePid()
                const secs = (useClient(ai), sections(pid))
                const heads: string[] = []
                const pull = (path: string) =>
                        snapshot(rich(path)).forEach((p) => {
                                const text = p.runs.map((r) => r.text).join('')
                                if ((p.attrs.heading ?? '標準テキスト') === '見出し' && text) heads.push(text)
                        })
                secs.forEach((s) => {
                        if (s.kind === 'text') pull(sectionPath(s.id, pid))
                        elements(s.id, pid).forEach((el) => {
                                if (el.kind === 'text') pull(elemPath(s.id, el.id, pid))
                                if (el.kind === 'group') groupItems(s.id, el.id, pid).forEach((kid) => kid.kind === 'text' && pull(itemPath(s.id, el.id, kid.id, pid)))
                        })
                })
                if (heads.length === 0) return <div className="py-2 text-[#3c4043]">見出しを追加すると、目次に表示されます。</div>
                return (
                        <div className="flex flex-col gap-2 px-16 py-2">
                                {heads.map((h, i) => (
                                        <a key={i} className="cursor-pointer text-[#1a73e8] underline">
                                                {h}
                                        </a>
                                ))}
                        </div>
                )
        }
        return { ButtonView, Carousel, TableView, TocView }
}
