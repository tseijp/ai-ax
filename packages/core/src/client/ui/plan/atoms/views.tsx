import { useRef } from 'react'
import { useClient } from '../../utils/client'
import { DOW, EN, addDays, dayOf, fmtHour, fromIso, md, monday, monthDays, occurs, sameMonth, todayIso } from '../utils/date'
import { HOUR, moreLabel, toneOf } from '../const'
import { ampm } from '../utils/date'
import type { PlanEvent, PlanInput } from '../types'
import type { Scope } from '../context'
export const createViews = (scope: Scope) => {
        const { ai, input, today } = scope
        const hours = Array.from({ length: 24 }, (_, i) => i)
        const tone = (e: PlanEvent) => e.color ?? toneOf(e.name)
        const dayRows = (input: PlanInput, day: string): PlanEvent[] =>
                input
                        .events()
                        .filter((e) => occurs(e, day))
                        .sort((a, b) => a.start - b.start)
        const Chip = ({ e, top, height, wide }: { e: PlanEvent; top: number; height: number; wide?: boolean }) => {
                const drag = useRef<{ y: number } | null>(null)
                const down = (ev: any) => {
                        if (!input.onMove) return
                        drag.current = { y: ev.clientY }
                }
                const up = (ev: any) => {
                        const d = drag.current
                        drag.current = null
                        if (!d) return
                        const dy = ev.clientY - d.y
                        if (Math.abs(dy) < HOUR / 2) return input.onEvent?.(e)
                        input.onMove?.(e, e.date, Math.max(0, Math.min(23, e.start + Math.round(dy / HOUR))))
                }
                return (
                        <button onMouseDown={down} onMouseUp={up} onClick={(ev) => (ev.stopPropagation(), !input.onMove && input.onEvent?.(e))} style={{ top, height, background: `${tone(e)}1f`, borderColor: tone(e) }} className={`absolute flex flex-col overflow-hidden rounded-md border px-2 py-1 text-left text-[12px] leading-4 ${wide ? 'left-0 right-3' : 'left-0 right-1'}`}>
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
        const Column = ({ day, wide }: { day: string; wide?: boolean }) => {
                const rows = dayRows(input, day)
                return (
                        <div className="relative flex-1 border-l border-line">
                                {hours.map((h) => (
                                        <div key={h} onClick={() => input.onCell?.(day, h)} className="cursor-pointer border-b border-line hover:bg-pale hover:shadow-[inset_0_0_0_1px_#d9d9d9]" style={{ height: HOUR }} />
                                ))}
                                {rows
                                        .filter((e) => !e.allday)
                                        .map((e) => (
                                                <Chip key={e.id} e={e} top={e.start * HOUR + 1} height={Math.max(HOUR / 2, e.length * HOUR - 3)} wide={wide} />
                                        ))}
                        </div>
                )
        }
        const DayHead = ({ d }: { d: string }) => {
                return (
                        <button onClick={() => input.onDay?.(d)} className="flex flex-1 items-center justify-center gap-1 py-1">
                                <span className="text-[10px] text-mute">{EN[fromIso(d).getDay()]}</span>
                                <span className={`flex h-5 min-w-5 items-center justify-center rounded-full text-[10px] ${d === todayIso() ? 'bg-ink text-white' : ''}`}>{dayOf(d)}</span>
                        </button>
                )
        }
        const AllDay = ({ days }: { days: string[] }) => {
                const rows = days.map((d) => dayRows(input, d).filter((e) => e.allday))
                if (!rows.some((r) => r.length)) return null
                return (
                        <div className="flex shrink-0 border-b border-line">
                                <div className="w-9 shrink-0" />
                                {days.map((d, i) => (
                                        <div key={d} className="flex min-w-0 flex-1 flex-col gap-0.5 border-l border-line p-0.5">
                                                {rows[i].map((e) => (
                                                        <button key={e.id} onClick={() => input.onEvent?.(e)} className="flex h-[20px] items-center overflow-hidden rounded-md px-2 text-[11px]" style={{ background: `${tone(e)}1f`, color: tone(e) }}>
                                                                <span className="truncate">{e.name}</span>
                                                        </button>
                                                ))}
                                        </div>
                                ))}
                        </div>
                )
        }
        const WeekView = () => {
                const date = (useClient(ai), today())
                const days = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(monday(date), i))
                return (
                        <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-edge bg-white">
                                <div className="flex shrink-0 border-b border-line">
                                        <div className="w-9 shrink-0" />
                                        {days.map((d) => (
                                                <DayHead key={d} d={d} />
                                        ))}
                                </div>
                                <AllDay days={days} />
                                <div className="min-h-0 flex-1 overflow-y-auto">
                                        <div className="flex">
                                                <Hours />
                                                {days.map((d) => (
                                                        <Column key={d} day={d} wide />
                                                ))}
                                        </div>
                                </div>
                        </div>
                )
        }
        const DayView = () => {
                const date = (useClient(ai), today())
                return (
                        <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-edge bg-white">
                                <div className="flex items-center gap-1 py-1 pl-[81px]">
                                        <DayHead d={date} />
                                </div>
                                <AllDay days={[date]} />
                                <div className="min-h-0 flex-1 overflow-y-auto">
                                        <div className="flex">
                                                <Hours />
                                                <Column day={date} />
                                        </div>
                                </div>
                        </div>
                )
        }
        const MonthView = () => {
                const date = (useClient(ai), today())
                const start = monday(`${date.slice(0, 7)}-01`)
                const weeks = Math.ceil((((fromIso(`${date.slice(0, 7)}-01`).getDay() + 6) % 7) + monthDays(date)) / 7)
                const rows = Array.from({ length: weeks }, (_, r) => [0, 1, 2, 3, 4, 5, 6].map((c) => addDays(start, r * 7 + c)))
                return (
                        <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-edge bg-white">
                                {rows.map((row, w) => (
                                        <div key={w} className="flex min-h-0 flex-1 border-b border-line last:border-b-0">
                                                {row.map((d, i) => (
                                                        <div key={d} className={`flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 px-1 pt-1 hover:bg-pale ${i > 0 ? 'border-l border-line' : ''}`} onClick={() => input.onCell?.(d, -1)}>
                                                                <button onClick={(e) => (e.stopPropagation(), input.onDay?.(d))} className="flex flex-col items-center gap-0.5">
                                                                        {w === 0 && <span className="pt-1 text-[11px] text-mute">{DOW[fromIso(d).getDay()]}</span>}
                                                                        <span className={`flex h-6 min-w-6 items-center justify-center whitespace-nowrap rounded-full px-1 text-[12px] ${d === todayIso() ? 'bg-ink text-white' : sameMonth(d, date) ? '' : 'text-mute'}`}>{dayOf(d) === 1 ? md(d) : dayOf(d)}</span>
                                                                </button>
                                                                {dayRows(input, d)
                                                                        .slice(0, 3)
                                                                        .map((e) => (
                                                                                <button key={e.id} onClick={(ev) => (ev.stopPropagation(), input.onEvent?.(e))} className="flex items-center gap-1.5 rounded px-2 py-0.5 text-left text-[12px] hover:bg-band">
                                                                                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: tone(e) }} />
                                                                                        {!e.allday && <span className="shrink-0 text-mute">{fmtHour(e.start)}</span>}
                                                                                        <span className="truncate">{e.name}</span>
                                                                                </button>
                                                                        ))}
                                                                {dayRows(input, d).length > 3 && (
                                                                        <button onClick={(ev) => (ev.stopPropagation(), input.onDay?.(d))} className="px-2 text-left text-[12px] text-mute">
                                                                                {moreLabel(dayRows(input, d).length - 3)}
                                                                        </button>
                                                                )}
                                                        </div>
                                                ))}
                                        </div>
                                ))}
                        </div>
                )
        }
        const Calendar = () => {
                const view = useClient(ai).view
                if (view === 'day') return <DayView />
                if (view === 'month') return <MonthView />
                return <WeekView />
        }
        return { WeekView, DayView, MonthView, Calendar }
}
