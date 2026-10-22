import { useRef } from 'react'
import { Icon } from '../../atoms'
import { More } from '../../drive/ui/atoms/leaf'
import { hueOf } from '../../excel/const'
import { fmt, groupsOf, valuesOf } from '../../excel/utils'
import { icons } from '../../drive/ui/icons'
import { cardWidth, emptyLabel, noteLabel, pinnedLabel, rowMenu, trashLabel } from '../const'
import { ctx } from '../context'
import type { ColDef } from '../../excel/types'
import type { RowEntry } from '../types'
import type { Item } from '../../atoms'
export interface CardProps {
        r: RowEntry
        cols: ColDef[]
        pid: string
        pick: (r: RowEntry) => (m: Item) => void
        context: (id: string) => (e: any) => void
        drag?: (r: RowEntry) => (e: any) => void
}
const Meta = ({ r, cols }: { r: RowEntry; cols: ColDef[] }) => {
        const chips = cols.filter((c) => c.kind === 'select' || c.kind === 'radio' || c.kind === 'multi' || c.kind === 'percent' || c.kind === 'yen' || c.kind === 'date').filter((c) => ctx.f.valueOf(r, c) !== '')
        if (chips.length === 0) return null
        return (
                <div className="mt-2 flex flex-wrap gap-1.5">
                        {chips.slice(0, 4).map((c) => {
                                const v = ctx.f.valueOf(r, c)
                                const hue = c.options ? hueOf(v.split(',')[0].trim(), c.options) : { bg: '#f1f1f1', ink: '#1f1f21' }
                                return (
                                        <span key={c.id} className="flex h-6 items-center rounded-md px-2 text-[11px]" style={{ background: hue.bg, color: hue.ink }}>
                                                {fmt(c.kind, v)}
                                        </span>
                                )
                        })}
                </div>
        )
}
export const Card = ({ r, cols, pid, pick, context, drag }: CardProps) => {
        const ai = ctx.ai
        const texts = cols.filter((c) => c.kind === 'text' || c.kind === 'number' || c.kind === 'link' || c.kind === 'lookup')
        const title = ctx.f.valueOf(r, texts[0] ?? cols[0] ?? { id: '', name: '', kind: 'text' }).split('\n')[0] || noteLabel
        const sub = texts[1] ? ctx.f.valueOf(r, texts[1]).split('\n')[0] : ''
        return (
                <article data-row={r.id} draggable={!!drag} onDragStart={drag?.(r)} onClick={() => !r.trashed && void ai.open_row({ row: r.id, page: pid })} onContextMenu={context(`row:${r.id}`)} className="group/card relative flex cursor-pointer flex-col rounded-xl border border-edge bg-white p-3 hover:bg-pale">
                        <div className="flex items-start gap-2">
                                <div className="min-w-0 flex-1">
                                        <p className="truncate text-[14px] font-bold">{title}</p>
                                        {sub && <p className="mt-0.5 truncate text-[12px] text-mute">{sub}</p>}
                                </div>
                                {!r.trashed && (
                                        <button onClick={(e) => (e.stopPropagation(), void ai.pin_row({ row: r.id, page: pid }))} className={`-m-1 flex rounded-full p-1 ${r.pinned ? 'text-ink' : 'text-mute'}`}>
                                                <Icon name={r.pinned ? icons.keepFill : icons.keep} size={20} />
                                        </button>
                                )}
                                <More id={`row:${r.id}`} items={rowMenu(r)} pick={pick(r)} cls="flex -m-1" btn="h-7 w-7 hover:bg-band" size={20} />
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
export const Pinned = ({ rows, cols, pid, pick, context }: { rows: RowEntry[] } & Omit<CardProps, 'r'>) => <Grid label={pinnedLabel} rows={rows.filter((r) => r.pinned && !r.trashed)} cols={cols} pid={pid} pick={pick} context={context} />
export const Cards = ({ rows, cols, pid, pick, context }: { rows: RowEntry[] } & Omit<CardProps, 'r'>) => {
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
export const Kanban = ({ rows, cols, pid, pick, context, group, shown }: { rows: RowEntry[]; group: string; shown: number } & Omit<CardProps, 'r'>) => {
        const ai = ctx.ai
        const col = cols.find((c) => c.id === group)
        const values = groupsOf(col, valuesOf(rows.map((r) => ({ row: r, values: Object.fromEntries(cols.map((c) => [c.id, ctx.f.valueOf(r, c)])) })), group))
        const lanes = ['', ...values]
        const dragging = useRef<string>('')
        const drag = (r: RowEntry) => (e: any) => {
                dragging.current = r.id
                e.dataTransfer?.setData('text/plain', r.id)
        }
        const drop = (v: string) => (e: any) => {
                e.preventDefault()
                const id = dragging.current || e.dataTransfer?.getData('text/plain')
                dragging.current = ''
                if (id) void ai.set_value({ row: id, field: group, value: v, page: pid })
        }
        const width = `calc((100% - ${16 * (shown - 1)}px) / ${shown})`
        return (
                <div className="flex gap-4 overflow-x-auto pt-5">
                        {lanes.map((v) => {
                                const hue = v ? hueOf(v, col?.options ?? []) : { bg: '#f1f1f1', ink: '#8b8b8b' }
                                const mine = rows.filter((r) => !r.trashed && (col ? ctx.f.valueOf(r, col).split(',').map((x) => x.trim()).includes(v) || (v === '' && ctx.f.valueOf(r, col) === '') : false))
                                if (v === '' && mine.length === 0) return null
                                return (
                                        <div key={v} className="flex shrink-0 flex-col gap-3" style={{ width }} onDragOver={(e) => e.preventDefault()} onDrop={drop(v)}>
                                                <span className="flex h-7 w-fit items-center gap-1 rounded-md px-2 text-[12px]" style={{ background: hue.bg, color: hue.ink }}>
                                                        {v || '（空白）'}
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
