import { useRef, useState } from 'react'
import { useWidth } from '../../utils/width'
import { Icon, More, windowOf } from '../../utils/atoms'
import { blankLabel, choosy, dated, fmt, groupsOf, hueOf, numeric, parts as partsOf, valuesOf } from '../../excel'
import { cardWidth, emptyLabel, laneMax, noteLabel, pinnedLabel, rowMenu, trashLabel } from '../const'
import { keep, keepFill } from '../icons'
import type { ColDef } from '../../excel'
import type { RowEntry } from '../types'
import type { Item } from '../../utils/atoms'
export interface CardProps {
        r: RowEntry
        cols: ColDef[]
        pid: string
        pick: (r: RowEntry) => (m: Item) => void
        context: (id: string) => (e: any) => void
        drag?: (r: RowEntry) => (e: any) => void
}
import type { Scope } from '../context'
export const createCards = (scope: Scope, parts: any) => {
        const { ai, f, ui } = scope
        const Meta = ({ r, cols }: { r: RowEntry; cols: ColDef[] }) => {
                const chips = cols.filter((c) => choosy(c.kind) || c.kind === 'percent' || c.kind === 'yen' || dated(c.kind)).filter((c) => f.valueOf(r, c) !== '')
                if (chips.length === 0) return null
                return (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                                {chips.slice(0, 4).map((c) => {
                                        const v = f.valueOf(r, c)
                                        const hue = c.options ? hueOf(partsOf(v)[0] ?? '', c.options) : { bg: '#f1f1f1', ink: '#1f1f21' }
                                        return (
                                                <span key={c.id} className="flex h-6 items-center rounded-md px-2 text-[11px]" style={{ background: hue.bg, color: hue.ink }}>
                                                        {fmt(c.kind, v)}
                                                </span>
                                        )
                                })}
                        </div>
                )
        }
        const Card = ({ r, cols, pid, pick, context, drag }: CardProps) => {
                const page = r.page ?? pid
                const id = `row:${r.id}`
                const texts = cols.filter((c) => c.kind === 'text' || numeric(c.kind) || c.kind === 'link' || c.kind === 'lookup')
                const title = f.valueOf(r, texts[0] ?? cols[0] ?? { id: '', kind: 'text' }).split('\n')[0] || noteLabel
                const sub = texts[1] ? f.valueOf(r, texts[1]).split('\n')[0] : ''
                return (
                        <article data-row={r.id} draggable={!!drag} onDragStart={drag?.(r)} onClick={() => !r.trashed && void ai.open_row({ row: r.id, page })} onContextMenu={context(id)} className="group/card relative flex cursor-pointer flex-col rounded-xl border border-edge bg-white p-3 hover:bg-pale">
                                <div className="flex items-start gap-2">
                                        <div className="min-w-0 flex-1">
                                                <p className="truncate text-[14px] font-bold">{title}</p>
                                                {sub && <p className="mt-0.5 truncate text-[12px] text-mute">{sub}</p>}
                                        </div>
                                        {!r.trashed && (
                                                <button onClick={(e) => (e.stopPropagation(), void ai.pin_row({ row: r.id, page }))} className={`-m-1 flex rounded-full p-1 ${r.pinned ? 'text-ink' : 'text-mute'}`}>
                                                        <Icon name={r.pinned ? keepFill : keep} size={20} />
                                                </button>
                                        )}
                                        <More items={rowMenu(r)} pick={pick(r)} open={ui.open(id)} flip={ui.flip(id)} point={ui.point?.()} cls="flex -m-1" btn="h-7 w-7 hover:bg-band" size={20} />
                                </div>
                                <Meta r={r} cols={cols} />
                        </article>
                )
        }
        const Grid = ({ label, rows, cols, pid, pick, context }: { label?: string; rows: RowEntry[] } & Omit<CardProps, 'r'>) => {
                if (rows.length === 0) return null
                return (
                        <div>
                                {label && <p className="pb-3 text-[12px] text-mute">{label}</p>}
                                <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${cardWidth}px, 1fr))` }}>
                                        {rows.map((r) => (
                                                <Card key={r.id} r={r} cols={cols} pid={pid} pick={pick} context={context} />
                                        ))}
                                </div>
                        </div>
                )
        }
        const Pinned = ({ rows, cols, pid, pick, context }: { rows: RowEntry[] } & Omit<CardProps, 'r'>) => <Grid label={pinnedLabel} rows={rows.filter((r) => r.pinned && !r.trashed)} cols={cols} pid={pid} pick={pick} context={context} />
        const Cards = ({ rows, cols, pid, pick, context }: { rows: RowEntry[] } & Omit<CardProps, 'r'>) => {
                const rest = rows.filter((r) => !r.pinned && !r.trashed)
                const bin = rows.filter((r) => r.trashed)
                if (rest.length === 0 && bin.length === 0) return <p className="pt-8 text-mute">{emptyLabel}</p>
                return (
                        <div className="flex flex-col gap-6 pt-5">
                                <Grid rows={rest} cols={cols} pid={pid} pick={pick} context={context} />
                                <Grid label={trashLabel} rows={bin} cols={cols} pid={pid} pick={pick} context={context} />
                        </div>
                )
        }
        const Kanban = ({ rows, cols, pid, pick, context, group, active = '' }: { rows: RowEntry[]; group: string; active?: string } & Omit<CardProps, 'r'>) => {
                const { ref, w } = useWidth()
                const col = cols.find((c) => c.id === group)
                const of = (r: RowEntry) => (col ? f.valueOf(r, col) : '')
                const values = groupsOf(
                        col,
                        valuesOf(
                                rows.map((r) => ({ row: r, values: { [group]: of(r) } })),
                                group,
                        ),
                )
                const blank = rows.some((r) => !r.trashed && of(r) === '')
                const lanes = [...(blank ? [''] : []), ...values].map((v) => ({ id: v }))
                const shown = Math.max(1, Math.min(laneMax, Math.floor((w + 16) / (cardWidth + 16))))
                const dragging = useRef<{ id: string; page: string }>({ id: '', page: '' })
                const [over, setOver] = useState('')
                const drag = (r: RowEntry) => (e: any) => {
                        dragging.current = { id: r.id, page: r.page ?? pid }
                        e.dataTransfer?.setData('text/plain', r.id)
                }
                const drop = (v: string) => (e: any) => {
                        e.preventDefault()
                        setOver('')
                        const d = dragging.current
                        dragging.current = { id: '', page: '' }
                        if (d.id) void ai.set_value({ row: d.id, field: group, value: v, page: d.page })
                }
                const width = `calc((100% - ${16 * (shown - 1)}px) / ${shown})`
                return (
                        <div ref={ref} className="flex min-h-0 flex-1 gap-4 overflow-x-auto pt-5">
                                {windowOf(lanes, active, shown).map(({ id: v }) => {
                                        const hue = v ? hueOf(v, col?.options ?? []) : { bg: '#f1f1f1', ink: '#8b8b8b' }
                                        const mine = rows.filter((r) => !r.trashed && (v === '' ? of(r) === '' : partsOf(of(r)).includes(v)))
                                        return (
                                                <div key={v} className={`flex min-h-[240px] shrink-0 flex-col gap-3 rounded-xl p-1 ${over === v ? 'bg-band ring-2 ring-ink/30' : ''}`} style={{ width }} onDragOver={(e) => (e.preventDefault(), over !== v && setOver(v))} onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as any) && setOver('')} onDrop={drop(v)}>
                                                        <span className={`flex h-7 w-fit items-center gap-1 rounded-md px-2 text-[12px] ${v === active ? 'ring-1 ring-ink/40' : ''}`} style={{ background: hue.bg, color: hue.ink }}>
                                                                {v || blankLabel}
                                                                <span className="opacity-60">{mine.length}</span>
                                                        </span>
                                                        {mine.map((r) => (
                                                                <Card key={r.id} r={r} cols={cols} pid={pid} pick={pick} context={context} drag={drag} />
                                                        ))}
                                                </div>
                                        )
                                })}
                        </div>
                )
        }
        return { Card, Pinned, Cards, Kanban }
}
