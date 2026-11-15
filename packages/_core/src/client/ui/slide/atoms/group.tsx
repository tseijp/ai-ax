import { useRef } from 'react'
import { useClient } from '../../utils/client'
import { Icon } from '../../utils/atoms'
import { linkProps } from '../utils/rich/utils/link'
import { collapseLook } from '../const'
import { arrowDownward, arrowUpward, keyboardArrowDown, keyboardArrowUp } from '../utils/icons'
import { stop } from '../../utils/atoms'
import type { ElementEntry, SectionEntry } from '../types'
import type { Scope } from './context'
import type { Placement } from '../utils/layout/utils/grid'
export const createGroup = (scope: Scope, parts: any) => {
        const { ai, m, input, usePid, useRow } = scope
        const ReadCell = ({ s, el, place, gspan, parent }: { s: SectionEntry; el: ElementEntry; place?: Placement; gspan?: number; parent?: string }) => {
                const key = parent ? `${s.id}:${parent}:${el.id}` : `${s.id}:${el.id}`
                const pid = usePid()
                const row = useRow()
                const Custom = input.render?.[el.kind]
                return (
                        <div className={'flex min-w-0 flex-col ' + (place || (el.span && gspan) ? '' : 'w-full')} style={{ gridColumn: place ? `${place.start + 1} / span ${place.span}` : undefined, width: !place && el.span && gspan ? `${(Math.min(el.span, gspan) / gspan) * 100}%` : undefined }}>
                                {Custom && <Custom s={s} el={el} itemKey={key} pid={pid} row={row} live={false} selected={false} pick={() => {}} />}
                                {!Custom &&
                                        el.kind === 'image' &&
                                        (el.src ? (
                                                <a {...linkProps(el.href)}>
                                                        <img src={el.src} alt={el.alt ?? el.caption} className="w-full object-cover" style={{ height: el.height ?? 247 }} />
                                                </a>
                                        ) : (
                                                <div className="w-full bg-[#f8f9fa]" style={{ height: el.height ?? 247 }} />
                                        ))}
                                {!Custom && el.kind === 'image' && el.caption && <span className="mt-4 pb-1 text-center text-[#00657f] underline">{el.caption}</span>}
                                {!Custom && el.kind === 'text' && (
                                        <div className="py-2">
                                                <parts.Rich path={m.keyPath(key, pid)} placeholder="" />
                                        </div>
                                )}
                                {!Custom && el.kind === 'group' && <GroupView s={s} el={el} gspan={gspan ?? place?.span} />}
                                {!Custom && el.kind === 'carousel' && <parts.Carousel el={el} itemKey={key} />}
                                {!Custom && el.kind === 'table' && <parts.TableView el={el} itemKey={key} live={false} />}
                                {!Custom && (el.kind === 'button' || el.kind === 'social') && <parts.ButtonView el={el} inverted={s.style === 'スタイル 3'} />}
                                {!Custom && el.kind === 'spacer' && <div className="w-full" style={{ height: el.height ?? 60 }} />}
                        </div>
                )
        }
        const GroupView = ({ s, el, live, gspan, locked }: any) => {
                const gkey = `${s.id}:${el.id}`
                const root = useRef<HTMLDivElement>(null)
                const pid = usePid()
                const kids = (useClient(ai), m.groupItems(s.id, el.id, pid))
                const closed = !!el.collapsible && !!el.closed
                const textFirst = kids[0]?.kind === 'text'
                const shown = closed ? kids.slice(0, 1) : kids
                const look = collapseLook(s.style === 'スタイル 3')
                const toggle = (e: any) => (stop(e), void ai.toggle_open({ id: gkey }))
                const onClickCapture = (e: any) => {
                        if (!live) return
                        if (!root.current?.contains(e.target)) return
                        const pass = (e.target as HTMLElement).closest?.('button, a, [data-eid]')
                        if (pass && root.current?.contains(pass)) return
                        e.stopPropagation()
                        void ai.set_select({ id: gkey })
                }
                return (
                        <div ref={root} data-container={gkey} className="flex cursor-pointer flex-col gap-4 px-4" onClickCapture={onClickCapture}>
                                {shown.map((kid, i) => (
                                        <div key={kid.id} className={'relative ' + (el.collapsible && i === 0 && textFirst ? 'border-b pb-1 ' + look.line : '')}>
                                                <div className="flex items-start">
                                                        <div className="min-w-0 flex-1">{live ? <parts.Cell s={s} el={kid} parent={el.id} gspan={gspan} first={i === 0} locked={locked} /> : <ReadCell s={s} el={kid} gspan={gspan} parent={el.id} />}</div>
                                                        {el.collapsible && i === 0 && textFirst && (
                                                                <button className={'mt-2 flex-none ' + look.toggle} onClick={toggle}>
                                                                        <Icon name={closed ? keyboardArrowDown : keyboardArrowUp} size={22} />
                                                                </button>
                                                        )}
                                                </div>
                                                {el.collapsible && i === 0 && !textFirst && (
                                                        <button className="absolute -bottom-4 left-1/2 z-10 flex size-8 -translate-x-1/2 items-center justify-center rounded-full border border-[#dadada] bg-white text-[#5e5e5e] shadow-[0_1px_4px_rgba(0,0,0,0.3)]" onClick={toggle}>
                                                                <Icon name={closed ? arrowDownward : arrowUpward} size={16} />
                                                        </button>
                                                )}
                                        </div>
                                ))}
                        </div>
                )
        }
        return { ReadCell, GroupView }
}
