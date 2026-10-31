import { useEffect, useMemo, useRef, useState } from 'react'
import { setAtom, useAtomValue } from '../../utils/atom'
import { useClient } from '../../utils/client'
import { Icon } from '../../utils/atoms'
import { createCellDrag } from '../utils/gesture/move'
import { createResizer } from '../utils/gesture/resize'
import { watchVisibleCenter } from '../utils/gesture/center'
import { compress } from '../utils/layout/utils/grid'
import { editAtom } from '../atoms'
import { add, height as heightIcon, openInFull, openWith } from '../utils/icons'
import { stop } from '../../utils/atoms'
import type { Placement } from '../utils/layout/utils/grid'
import type { ElementEntry, SectionEntry } from '../types'
import type { Scope } from './context'
export const createCell = (scope: Scope, parts: any) => {
        const { ai, m, input, usePid, useRow } = scope
        const Handle = ({ pos, icon, turn, size = 18, drag }: any) => (
                <span ref={drag.ref} className={'pointer-events-auto absolute flex size-6 touch-none items-center justify-center rounded-full bg-[#4185f4] text-white ' + pos} onClick={stop}>
                        <Icon name={icon} size={size} className={turn ? 'rotate-90' : ''} />
                </span>
        )
        const Frame = ({ vertical, horizontal = true, resizer }: any) => (
                <div data-frame="" className="pointer-events-none absolute inset-0 z-[5] border-2 border-[#4185f4]">
                        {horizontal && <Handle pos="left-[-1px] top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize" icon={heightIcon} turn drag={resizer.left} />}
                        {horizontal && <Handle pos="right-[-1px] top-1/2 translate-x-1/2 -translate-y-1/2 cursor-ew-resize" icon={heightIcon} turn drag={resizer.right} />}
                        {vertical && horizontal && <Handle pos="bottom-[-1px] left-[-1px] -translate-x-1/2 translate-y-1/2 cursor-nesw-resize" icon={openInFull} size={16} drag={resizer.bottomLeft} />}
                        {vertical && <Handle pos="bottom-[-1px] left-1/2 -translate-x-1/2 translate-y-1/2 cursor-ns-resize" icon={heightIcon} drag={resizer.bottom} />}
                        {vertical && horizontal && <Handle pos="bottom-[-1px] right-[-1px] translate-x-1/2 translate-y-1/2 cursor-nwse-resize" icon={openInFull} turn size={16} drag={resizer.bottomRight} />}
                </div>
        )
        const Grip = ({ drag, shown, pos = 'left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rotate-90' }: any) => (
                <button ref={drag.ref} title="ドラッグして並べ替え" style={shown ? { opacity: 1, pointerEvents: 'auto' } : undefined} className={'cell-grip absolute z-20 flex cursor-grab touch-none items-center rounded bg-white text-[#4185f4] shadow ' + pos} onClick={stop}>
                        <Icon name={openWith} size={20} />
                </button>
        )
        const SectionGrip = ({ drag, boxRef, shown }: any) => {
                const pin = useRef<HTMLButtonElement>(null)
                const setRef = useMemo(() => (n: any) => ((pin.current = n), drag.ref(n)), [drag])
                useEffect(() => watchVisibleCenter(boxRef.current, pin.current), [])
                return (
                        <button ref={setRef} title="ドラッグして並べ替え" className={'absolute left-1 z-20 flex -translate-y-1/2 cursor-grab touch-none items-center rounded bg-white py-1 text-[#5e5e5e] shadow transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 ' + (shown ? 'opacity-100' : 'pointer-events-none opacity-0')} onClick={stop}>
                                <Icon name={openWith} size={20} />
                        </button>
                )
        }
        const kindVertical = (k: string) => k === 'image' || k === 'carousel' || k === 'spacer' || k === 'chart'
        const focusKind = (k: string) => k === 'text' || k === 'button' || k === 'social' || k === 'field'
        const barOf = (el: ElementEntry, itemKey: string) => {
                const custom = input.bar?.[el.kind]
                if (custom) {
                        const Bar = custom
                        return <Bar v={el} itemKey={itemKey} />
                }
                if (el.kind === 'text') return <parts.FormatToolbar />
                if (el.kind === 'group') return <parts.GroupToolbar v={el} />
                if (el.kind === 'image') return <parts.ImageToolbar v={el} />
                if (el.kind === 'carousel') return <parts.CarouselToolbar />
                if (el.kind === 'table') return <parts.TableToolbar v={el} />
                if (el.kind === 'button' || el.kind === 'social') return <parts.ButtonToolbar v={el} />
                return <parts.SmallToolbar />
        }
        const Cell = ({ s, el, parent, locked, place, gspan, first }: { s: SectionEntry; el: ElementEntry; parent?: string; locked?: boolean; place?: Placement; gspan?: number; first?: boolean }) => {
                const pid = usePid()
                const row = useRow()
                const key = parent ? `${s.id}:${parent}:${el.id}` : `${s.id}:${el.id}`
                const parentKey = parent ? `${s.id}:${parent}` : undefined
                const box = useRef<HTMLDivElement | null>(null)
                const selected = useClient(ai).selected
                const zoomed = !!useClient(ai).zoom
                const isSelected = selected === key
                const editing = useAtomValue(editAtom) === key
                const [ghost, setGhost] = useState<any>(null)
                const pick = (e: any) => (stop(e), setAtom(editAtom, ''), void ai.set_select({ id: key }))
                const mover = useMemo(
                        () =>
                                createCellDrag({
                                        box: () => box.current,
                                        key,
                                        parentKey,
                                        kind: el.kind,
                                        locked,
                                        grabbed: () => ai.selected === parentKey,
                                        onStart: (id: string) => (setAtom(editAtom, ''), void ai.set_select({ id })),
                                        onEnd: (spot: any, id) => {
                                                if (spot.kind === 'place') return ai.place_element({ id, container: spot.container, start: spot.start, span: spot.span, others: spot.others })
                                                if (spot.kind === 'into') return spot.container.includes(':') ? ai.move_element({ id, container: spot.container, before: spot.before }) : ai.place_element({ id, container: spot.container, before: spot.before })
                                                if (spot.kind === 'wrap') return ai.wrap_element({ id, target: spot.target, side: spot.side })
                                                return ai.eject_element({ id, before: spot.before })
                                        },
                                        onPick: (id) => void ai.set_select({ id }),
                                        squeeze: compress,
                                }),
                        [key, parentKey, locked],
                )
                const setRef = useMemo(() => (n: HTMLDivElement | null) => ((box.current = n), mover.body.ref(n)), [mover])
                const resizer = useMemo(
                        () =>
                                createResizer({
                                        box: () => box.current,
                                        onStart: () => setAtom(editAtom, ''),
                                        onPreview: setGhost,
                                        onCommit: async (r) => {
                                                if (parent) {
                                                        await ai.set_size({ width: r.span, height: r.height })
                                                        if (r.group) {
                                                                await ai.place_element({ id: parentKey, start: r.group.start, span: r.group.span, others: r.others, items: r.items })
                                                                await ai.set_select({ id: key })
                                                        }
                                                } else if (r.span !== undefined) await ai.place_element({ id: key, start: r.start, span: r.span, others: r.others, height: r.height })
                                                else if (r.height !== undefined) await ai.set_size({ height: r.height })
                                                setGhost(null)
                                        },
                                }),
                        [key, parent],
                )
                const height = ghost?.h ?? el.height
                const gs = gspan ?? 12
                const childW = parent && el.span ? `${(Math.min(el.span, gs) / gs) * 100}%` : undefined
                const gripShown = isSelected || (!!parentKey && selected === parentKey && !!first) || ((locked || zoomed) && focusKind(el.kind))
                const Custom = input.render?.[el.kind]
                return (
                        <div ref={setRef} data-eid={el.id} {...(isSelected ? { 'data-keep-select': '' } : {})} className={'group/cell relative flex min-w-0 flex-col ' + (parent && !childW ? 'w-full' : '')} style={{ gridColumn: place ? `${place.start + 1} / span ${place.span}` : undefined, width: childW }}>
                                {isSelected && <parts.Float anchor={box}>{barOf(el, key)}</parts.Float>}
                                {isSelected && <Frame vertical={kindVertical(el.kind)} horizontal={!locked} resizer={resizer} />}
                                {el.kind !== 'group' && <Grip drag={mover.grip} shown={gripShown} />}
                                {Custom && <Custom s={s} el={el} itemKey={key} pid={pid} row={row} live selected={isSelected} pick={pick} height={height} />}
                                {!Custom && el.kind === 'image' && el.src && <img src={el.src} alt={el.alt ?? el.caption} data-body draggable={false} className="w-full cursor-move object-cover" style={{ height: height ?? 247 }} onClick={pick} />}
                                {!Custom && el.kind === 'image' && !el.src && (
                                        <div data-body className="flex w-full cursor-move items-center justify-center border border-dashed border-[#dadada] bg-[#f8f9fa]" style={{ height: height ?? 247 }} onClick={pick}>
                                                <button title="画像をアップロード" className="flex size-12 items-center justify-center rounded-full bg-white text-[#202124] shadow-[0_1px_4px_rgba(0,0,0,0.3)]" onClick={(e) => (stop(e), void ai.upload_element_image({ id: key }))}>
                                                        <Icon name={add} size={24} />
                                                </button>
                                        </div>
                                )}
                                {!Custom && el.kind === 'image' && el.caption && (
                                        <a className="mt-4 cursor-pointer pb-1 text-center text-[#00657f] underline" onClick={pick}>
                                                {el.caption}
                                        </a>
                                )}
                                {!Custom && el.kind === 'text' && (
                                        <div className="min-h-[46px] w-full cursor-pointer py-2" onClick={(e: any) => (pick(e), setAtom(editAtom, key))}>
                                                {isSelected && editing ? <parts.RichEdit path={m.keyPath(key, pid)} /> : <parts.Rich path={m.keyPath(key, pid)} />}
                                        </div>
                                )}
                                {!Custom && el.kind === 'group' && <parts.GroupView s={s} el={el} live gspan={gspan ?? place?.span} locked={locked} />}
                                {!Custom && el.kind === 'carousel' && <parts.Carousel el={el} itemKey={key} height={ghost?.h} pick={pick} />}
                                {!Custom && el.kind === 'table' && <parts.TableView el={el} itemKey={key} live pick={pick} />}
                                {!Custom && (el.kind === 'button' || el.kind === 'social') && <parts.ButtonView el={el} itemKey={key} editable={isSelected} pick={pick} live inverted={s.style === 'スタイル 3'} />}
                                {!Custom && el.kind === 'spacer' && <div data-body className="w-full cursor-move border border-dashed border-[#dadada]" style={{ height: height ?? 60 }} onClick={pick} />}
                        </div>
                )
        }
        return { Frame, Grip, SectionGrip, Cell }
}
