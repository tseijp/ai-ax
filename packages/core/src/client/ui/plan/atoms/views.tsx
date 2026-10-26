import { useRef } from 'react'
import { DOW, EN, addDays, dayOf, fmtHour, fromIso, md, monday, monthDays, occurs, sameMonth, todayIso } from '../utils/date'
import { HOUR, moreLabel, toneOf } from '../const'
import { ampm } from '../utils/date'
import type { PlanEvent, PlanInput } from '../types'
export interface CalendarProps extends Omit<PlanInput, 'events'> {
        date: string
        events: PlanEvent[]
}
const hours = Array.from({ length: 24 }, (_, i) => i)
const tone = (e: PlanEvent) => e.color ?? toneOf(e.name)
const dayRows = (events: PlanEvent[], day: string): PlanEvent[] => events.filter((e) => occurs(e, day)).sort((a, b) => a.start - b.start)
const Chip = ({ e, top, height, wide, onEvent, onMove }: { e: PlanEvent; top: number; height: number; wide?: boolean } & Pick<CalendarProps, 'onEvent' | 'onMove'>) => {
        const drag = useRef<{ y: number } | null>(null)
        const down = (ev: any) => {
                if (!onMove) return
                drag.current = { y: ev.clientY }
        }
        const up = (ev: any) => {
                const d = drag.current
                drag.current = null
                if (!d) return
                const dy = ev.clientY - d.y
                if (Math.abs(dy) < HOUR / 2) return onEvent?.(e)
                onMove?.(e, e.date, Math.max(0, Math.min(23, e.start + Math.round(dy / HOUR))))
        }
        return (
                <button onMouseDown={down} onMouseUp={up} onClick={(ev) => (ev.stopPropagation(), !onMove && onEvent?.(e))} style={{ top, height, background: `${tone(e)}1f`, borderColor: tone(e) }} className={`absolute flex flex-col overflow-hidden rounded-md border px-2 py-1 text-left text-[12px] leading-4 hover:ring-1 hover:ring-ink/40 ${wide ? 'left-0 right-3' : 'left-0 right-1'}`}>
                        <span className="truncate font-bold" style={{ color: tone(e) }}>
                                {e.name}
                        </span>
                        <span className="truncate text-mute">{fmtHour(e.start)}</span>
                </button>
        )
}
const Hours = () => (
        <div className="flex w-9 shrink-0 flex-col bg-band">
                {hours.map((h, i) => (
                        <div key={h} className="relative shrink-0" style={{ height: HOUR }}>
                                {i > 0 && <span className="absolute -top-[7px] right-1 text-[10px] text-mute">{ampm(h)}</span>}
                        </div>
                ))}
        </div>
)
const Column = ({ day, wide, events, onCell, onEvent, onMove }: { day: string; wide?: boolean } & Pick<CalendarProps, 'events' | 'onCell' | 'onEvent' | 'onMove'>) => {
        const rows = dayRows(events, day)
        return (
                <div className="relative flex-1 border-l border-line">
                        {hours.map((h) => (
                                <div key={h} onClick={() => onCell?.(day, h)} className="cursor-pointer border-b border-line hover:bg-pale hover:shadow-[inset_0_0_0_1px_#d9d9d9]" style={{ height: HOUR }} />
                        ))}
                        {rows
                                .filter((e) => !e.allday)
                                .map((e) => (
                                        <Chip key={e.id} e={e} top={e.start * HOUR + 1} height={Math.max(HOUR / 2, e.length * HOUR - 3)} wide={wide} onEvent={onEvent} onMove={onMove} />
                                ))}
                </div>
        )
}
const DayHead = ({ d, onDay }: { d: string } & Pick<CalendarProps, 'onDay'>) => {
        return (
                <button onClick={() => onDay?.(d)} className="flex flex-1 items-center justify-center gap-1 py-1">
                        <span className="text-[10px] text-mute">{EN[fromIso(d).getDay()]}</span>
                        <span className={`flex h-5 min-w-5 items-center justify-center rounded-full text-[10px] ${d === todayIso() ? 'bg-ink text-white' : ''}`}>{dayOf(d)}</span>
                </button>
        )
}
const AllDay = ({ days, events, onEvent }: { days: string[] } & Pick<CalendarProps, 'events' | 'onEvent'>) => {
        const rows = days.map((d) => dayRows(events, d).filter((e) => e.allday))
        if (!rows.some((r) => r.length)) return null
        return (
                <div className="flex shrink-0 border-b border-line">
                        <div className="w-9 shrink-0" />
                        {days.map((d, i) => (
                                <div key={d} className="flex min-w-0 flex-1 flex-col gap-0.5 border-l border-line p-0.5">
                                        {rows[i].map((e) => (
                                                <button key={e.id} onClick={() => onEvent?.(e)} className="flex h-[20px] items-center overflow-hidden rounded-md px-2 text-[11px] hover:ring-1 hover:ring-ink/40" style={{ background: `${tone(e)}1f`, color: tone(e) }}>
                                                        <span className="truncate">{e.name}</span>
                                                </button>
                                        ))}
                                </div>
                        ))}
                </div>
        )
}
const WeekView = ({ date, events, onCell, onDay, onEvent, onMove }: CalendarProps) => {
        const days = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(monday(date), i))
        return (
                <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-edge bg-white">
                        <div className="flex shrink-0 border-b border-line">
                                <div className="w-9 shrink-0" />
                                {days.map((d) => (
                                        <DayHead key={d} d={d} onDay={onDay} />
                                ))}
                        </div>
                        <AllDay days={days} events={events} onEvent={onEvent} />
                        <div className="min-h-0 flex-1 overflow-y-auto">
                                <div className="flex">
                                        <Hours />
                                        {days.map((d) => (
                                                <Column key={d} day={d} wide events={events} onCell={onCell} onEvent={onEvent} onMove={onMove} />
                                        ))}
                                </div>
                        </div>
                </div>
        )
}
const DayView = ({ date, events, onCell, onDay, onEvent, onMove }: CalendarProps) => {
        return (
                <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-edge bg-white">
                        <div className="flex items-center gap-1 py-1 pl-[81px]">
                                <DayHead d={date} onDay={onDay} />
                        </div>
                        <AllDay days={[date]} events={events} onEvent={onEvent} />
                        <div className="min-h-0 flex-1 overflow-y-auto">
                                <div className="flex">
                                        <Hours />
                                        <Column day={date} events={events} onCell={onCell} onEvent={onEvent} onMove={onMove} />
                                </div>
                        </div>
                </div>
        )
}
const MonthView = ({ date, events, onCell, onDay, onEvent }: CalendarProps) => {
        const start = monday(`${date.slice(0, 7)}-01`)
        const weeks = Math.ceil((((fromIso(`${date.slice(0, 7)}-01`).getDay() + 6) % 7) + monthDays(date)) / 7)
        const rows = Array.from({ length: weeks }, (_, r) => [0, 1, 2, 3, 4, 5, 6].map((c) => addDays(start, r * 7 + c)))
        return (
                <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-edge bg-white">
                        {rows.map((row, w) => (
                                <div key={w} className="flex min-h-0 flex-1 border-b border-line last:border-b-0">
                                        {row.map((d, i) => (
                                                <div key={d} className={`flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 px-1 pt-1 hover:bg-pale ${i > 0 ? 'border-l border-line' : ''}`} onClick={() => onCell?.(d, -1)}>
                                                        <button onClick={(e) => (e.stopPropagation(), onDay?.(d))} className="flex flex-col items-center gap-0.5">
                                                                {w === 0 && <span className="pt-1 text-[11px] text-mute">{DOW[fromIso(d).getDay()]}</span>}
                                                                <span className={`flex h-6 min-w-6 items-center justify-center whitespace-nowrap rounded-full px-1 text-[12px] ${d === todayIso() ? 'bg-ink text-white' : sameMonth(d, date) ? '' : 'text-mute'}`}>{dayOf(d) === 1 ? md(d) : dayOf(d)}</span>
                                                        </button>
                                                        {dayRows(events, d)
                                                                .slice(0, 3)
                                                                .map((e) => (
                                                                        <button key={e.id} onClick={(ev) => (ev.stopPropagation(), onEvent?.(e))} className="flex items-center gap-1.5 rounded px-2 py-0.5 text-left text-[12px] hover:bg-band">
                                                                                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: tone(e) }} />
                                                                                {!e.allday && <span className="shrink-0 text-mute">{fmtHour(e.start)}</span>}
                                                                                <span className="truncate">{e.name}</span>
                                                                        </button>
                                                                ))}
                                                        {dayRows(events, d).length > 3 && (
                                                                <button onClick={(ev) => (ev.stopPropagation(), onDay?.(d))} className="px-2 text-left text-[12px] text-mute">
                                                                        {moreLabel(dayRows(events, d).length - 3)}
                                                                </button>
                                                        )}
                                                </div>
                                        ))}
                                </div>
                        ))}
                </div>
        )
}
export const Calendar = ({ view, ...p }: CalendarProps & { view: string }) => {
        if (view === 'day') return <DayView {...p} />
        if (view === 'month') return <MonthView {...p} />
        return <WeekView {...p} />
}
