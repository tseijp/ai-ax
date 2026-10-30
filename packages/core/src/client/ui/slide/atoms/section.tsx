import { useEffect, useMemo, useRef } from 'react'
import { setAtom, useAtomValue } from '../../utils/atom'
import { useClient } from '../../utils/client'
import { Icon } from '../../utils/atoms'
import { createSectionDrag } from '../utils/gesture/move'
import { watchVisibleCenter } from '../utils/gesture/center'
import { editAtom } from '../atoms'
import { styles, TRACKS, widgets } from '../const'
import { arrowRight, code as codeIcon, contentCopy, deleteIcon, expand, imageFill, palette } from '../utils/icons'
import { sectionBg } from './atoms'
import { prev, stop } from '../../utils/atoms'
import { flow } from '../utils/layout/utils/grid'
import { fit } from '../utils/layout/utils/fit'
import type { ElementEntry, SectionEntry } from '../types'
interface SectionBodyProps {
        s: SectionEntry
        els: ElementEntry[]
        live?: boolean
        editable?: boolean
        cols?: number
}
import type { Scope } from './context'
import { gridCls } from '../utils/layout/utils/frame'
export const createSection = (scope: Scope, parts: any) => {
        const { ai, m, input, usePid } = scope
        const SectionBody = (props: SectionBodyProps) => (
                <div className="mx-auto w-full max-w-[1280px]">
                        <SectionInner {...props} />
                </div>
        )
        const SectionInner = ({ s, els, live, editable, cols = 12 }: SectionBodyProps) => {
                const pid = usePid()
                if (s.kind === 'toc') return <parts.TocView />
                if (s.kind === 'divider')
                        return (
                                <div className="flex h-6 items-center">
                                        <div className="w-full border-t border-[#d1d1d1]" />
                                </div>
                        )
                if (s.kind === 'grid') {
                        const base = flow(els)
                        const places = fit(base, cols)
                        const shrunk = cols < TRACKS
                        return (
                                <div data-container={s.id} data-tracks={shrunk ? cols : undefined} className={'grid items-start gap-y-6 py-6 ' + gridCls(cols)} style={{ gridTemplateColumns: `repeat(${shrunk ? cols * 2 : cols}, minmax(0, 1fr))` }}>
                                        {els.map((el, i) => (live ? <parts.Cell key={el.id} s={s} el={el} locked={shrunk} place={places[i]} gspan={base[i].span} /> : <parts.ReadCell key={el.id} s={s} el={el} place={places[i]} gspan={base[i].span} />))}
                                </div>
                        )
                }
                if (s.kind === 'text')
                        return (
                                <div className="flex justify-center py-4">
                                        <div className="w-full text-center">{editable ? <parts.RichEdit path={m.sectionPath(s.id, pid)} /> : <parts.Rich path={m.sectionPath(s.id, pid)} placeholder={live ? 'クリックしてテキストを編集' : ''} />}</div>
                                </div>
                        )
                if (s.kind === 'image')
                        return (
                                <div className="flex flex-col">
                                        {s.src ? (
                                                <img src={s.src} alt={s.caption} draggable={false} className="w-full object-cover" style={{ height: s.height ?? 360 }} />
                                        ) : (
                                                <div className="flex w-full items-center justify-center border border-dashed border-[#dadada] bg-[#f8f9fa]" style={{ height: s.height ?? 360 }}>
                                                        <Icon name={imageFill} size={28} className="text-[#9a9da1]" />
                                                </div>
                                        )}
                                        {s.caption && <span className="mt-3 text-center text-[#00657f]">{s.caption}</span>}
                                </div>
                        )
                if (s.kind === 'embed')
                        return s.url ? (
                                <iframe src={s.url} className="h-[300px] w-full border-0 bg-white" />
                        ) : (
                                <div className="flex h-[120px] items-center justify-center gap-3 border border-dashed border-[#dadada] text-[#5e5e5e]">
                                        <Icon name={codeIcon} size={22} />
                                        <span className="max-w-[70%] truncate text-[14px]">{s.code || '埋め込みコンテンツ'}</span>
                                </div>
                        )
                if (s.href) return <iframe src={s.href} className="h-[360px] w-full border-0 bg-white" />
                return (
                        <div className="flex h-[120px] items-center justify-center gap-3 border border-dashed border-[#dadada] text-[#5e5e5e]">
                                <Icon name={widgets.find((w) => w.label === s.widget)?.icon ?? imageFill} size={22} />
                                <span className="text-[15px]">{s.widget}</span>
                        </div>
                )
        }
        const ColorPopup = ({ s, float }: { s: SectionEntry; float: boolean }) => {
                return (
                        <div className={'absolute -top-3 z-20 w-[164px] rounded-[4px] bg-white pb-2 shadow-[0_2px_10px_rgba(0,0,0,0.25)] ' + (float ? 'right-9' : 'left-9')} onClick={stop}>
                                <div className="flex h-[38px] items-center px-4 text-[12px] tracking-[0.8px] text-[#5e5e5e]">セクションの色</div>
                                <div className="flex flex-col">
                                        {styles.map((row) => (
                                                <button key={row.label} className={'flex h-12 items-center gap-4 px-4 text-left ' + (s.style === row.label ? 'bg-[#dadada]' : 'hover:bg-[#f9f9f9]')} onClick={() => void ai.set_style({ id: s.id, style: row.label as any })}>
                                                        <span className={'flex size-6 items-center justify-center text-[13px] ' + (row.border ? 'border border-[#dadada]' : '')} style={{ background: row.swatch, color: row.ink }}>
                                                                A
                                                        </span>
                                                        <span className="text-[#3c4043]">{row.label}</span>
                                                </button>
                                        ))}
                                </div>
                                <button className="flex h-12 w-full items-center gap-4 px-4 text-left hover:bg-[#f9f9f9]" onClick={() => void ai.upload_section_image({ id: s.id })}>
                                        <Icon name={imageFill} size={22} className="text-[#3c4043]" />
                                        <span className="flex-1 text-[#3c4043]">画像</span>
                                        <Icon name={arrowRight} size={20} className="text-[#5e5e5e]" />
                                </button>
                        </div>
                )
        }
        const SectionView = ({ s, cols = 12, sp, bar: barMode }: { s: SectionEntry; cols?: number; sp?: boolean; bar?: boolean }) => {
                const box = useRef<HTMLElement>(null)
                const { menu, active, selected, swatch } = useClient(ai)
                const zoomed = !!useClient(ai).zoom
                const pid = usePid()
                const els = m.elements(s.id, pid)
                const isSelected = selected === s.id
                const editing = useAtomValue(editAtom) === s.id
                const pillOn = menu === s.id || active === s.id
                const onClick = (e: any) => {
                        stop(e)
                        input.onClose?.()
                        setAtom(editAtom, s.id)
                        void ai.set_active({ id: s.id })
                        if (s.kind !== 'grid') void ai.set_select({ id: s.id })
                }
                const secDrag = useMemo(() => createSectionDrag({ box: () => box.current, onStart: () => setAtom(editAtom, ''), onEnd: (before, moved) => moved && ai.move_section({ id: s.id, before }) }), [s.id])
                const bar = s.kind === 'text' ? <parts.FormatToolbar /> : s.kind === 'widget' || s.kind === 'embed' ? <parts.WidgetToolbar v={s} /> : s.kind === 'image' ? <parts.ImageToolbar v={s} /> : <parts.SmallToolbar />
                const float = sp || barMode
                const pill = useRef<HTMLDivElement>(null)
                useEffect(() => watchVisibleCenter(box.current, pill.current), [])
                const pillCls = '-translate-y-1/2 flex-col py-3 ' + (float ? 'right-1 w-[28px] items-center ' + (pillOn ? 'flex' : 'hidden') : '-left-[27px] w-6 transition-opacity group-hover:opacity-100 flex ' + (pillOn ? 'opacity-100' : 'opacity-0'))
                return (
                        <section ref={box} data-sec={s.id} {...(isSelected ? { 'data-keep-select': '' } : {})} className={'group relative ' + (s.kind === 'divider' ? 'px-4 py-1' : 'pb-6 pt-4')} style={sectionBg(s, swatch) as any} onClick={onClick}>
                                <parts.SectionGrip drag={secDrag} boxRef={box} shown={pillOn} />
                                <div ref={pill} data-keep-select="" className={'absolute z-10 items-center gap-3 rounded-full bg-white shadow-[0_1px_5px_rgba(0,0,0,0.25)] ' + pillCls}>
                                        <div className="relative">
                                                <button title="セクションの色" className="block text-[#5e5e5e] hover:text-[#202124]" onPointerDown={(e) => (prev(e), stop(e), void ai.open_menu({ id: menu === s.id ? '' : s.id }))} onClick={stop}>
                                                        <Icon name={palette} size={18} />
                                                </button>
                                                {menu === s.id && <ColorPopup s={s} float={!!float} />}
                                        </div>
                                        {sp && !zoomed && (
                                                <button title="レイアウト編集" className="text-[#5e5e5e] hover:text-[#202124]" onPointerDown={(e) => (prev(e), stop(e), void ai.set_zoom({ id: s.id }))} onClick={stop}>
                                                        <Icon name={expand} size={18} />
                                                </button>
                                        )}
                                        <button title="セクションを複製" className="text-[#5e5e5e] hover:text-[#202124]" onPointerDown={(e) => (prev(e), stop(e), void ai.copy_section({ id: s.id }))} onClick={stop}>
                                                <Icon name={contentCopy} size={18} />
                                        </button>
                                        <button title="セクションを削除" className="text-[#5e5e5e] hover:text-[#202124]" onPointerDown={(e) => (prev(e), stop(e), void ai.remove_section({ id: s.id }))} onClick={stop}>
                                                <Icon name={deleteIcon} size={18} />
                                        </button>
                                </div>
                                {isSelected && s.kind !== 'grid' && <parts.Float anchor={box}>{bar}</parts.Float>}
                                {(isSelected || (active === s.id && !selected)) && <div className="pointer-events-none absolute inset-0 z-[5] rounded-[inherit] border-2 border-[#4185f4]" />}
                                <SectionBody s={s} els={els} live editable={isSelected && editing} cols={cols} />
                                <div className="absolute inset-x-0 bottom-0 border-b border-dashed border-[#dadada] md:group-last:hidden" />
                        </section>
                )
        }
        const ReadSection = ({ s, cols = 12 }: { s: SectionEntry; cols?: number }) => {
                const swatch = useClient(ai).swatch
                const pid = usePid()
                return (
                        <section className={s.kind === 'divider' ? 'px-4 py-1' : 'pb-6 pt-4'} style={sectionBg(s, swatch) as any}>
                                <SectionBody s={s} els={m.elements(s.id, pid)} cols={cols} />
                        </section>
                )
        }
        return { SectionBody, SectionView, ReadSection }
}
