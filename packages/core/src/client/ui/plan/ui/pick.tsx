import { useClient } from '../../react'
import { Drop, Icon } from '../../atoms'
import { DOW, addDays, dayOf, iso, todayIso } from '../date'
import { todayLabel, viewMenu } from '../const'
import { arrowBack, arrowForward, check, chevronLeft, chevronRight } from '../icons'
import { ctx } from '../context'
export const Period = () => {
        const ai = ctx.ai
        return (
                <div className="flex h-8 items-center overflow-hidden rounded-lg border border-edge">
                        <button onClick={() => void ai.shift_date({ dir: 'prev' })} className="flex h-full w-7 items-center justify-center text-mute hover:bg-pale">
                                <Icon name={arrowBack} size={18} />
                        </button>
                        <button onClick={() => void ai.set_date({ date: '' })} className="h-full border-x border-edge px-2 text-[12px] hover:bg-pale">
                                {todayLabel}
                        </button>
                        <button onClick={() => void ai.shift_date({ dir: 'next' })} className="flex h-full w-7 items-center justify-center text-mute hover:bg-pale">
                                <Icon name={arrowForward} size={18} />
                        </button>
                </div>
        )
}
export const ViewPick = ({ flip, menu, close }: { flip: (id: string) => (e: any) => void; menu: string; close: () => void }) => {
        const ai = ctx.ai
        const view = useClient(ai).view
        const cur = viewMenu.find((v) => v.id === view) ?? viewMenu[1]
        return (
                <div className="relative flex items-center">
                        <button onClick={flip('plan:view')} className="flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-band pl-3 pr-1.5 text-[12px] text-ink">
                                <Icon name={check} size={14} />
                                {cur.label}
                        </button>
                        {menu === 'plan:view' && <Drop align="left" cls="w-40" items={viewMenu} value={view} pick={(m) => (close(), void ai.set_view({ view: m.id }))} check={check} />}
                </div>
        )
}
export const MiniCal = ({ value, month, onPick, onMonth }: { value: string; month: string; onPick: (d: string) => void; onMonth: (m: string) => void }) => {
        const first = new Date(+month.slice(0, 4), +month.slice(5, 7) - 1, 1)
        const start = iso(new Date(first.getTime() - first.getDay() * 86400000))
        const rows = [0, 1, 2, 3, 4, 5].map((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => addDays(start, r * 7 + c)))
        const addMonth = (n: number) => {
                const d = new Date(+month.slice(0, 4), +month.slice(5, 7) - 1 + n, 1)
                return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        }
        const cls = (d: string) => {
                if (d === value && d !== todayIso()) return 'bg-ink text-white'
                if (d === todayIso()) return 'text-ink ring ring-ink'
                if (d.slice(0, 7) !== month) return 'text-mute'
                return ''
        }
        return (
                <div className="flex flex-col">
                        <div className="flex items-center justify-between pl-2">
                                <span className="font-bold">
                                        {+month.slice(0, 4)}年 {+month.slice(5, 7)}月
                                </span>
                                <div className="flex">
                                        <button onClick={() => onMonth(addMonth(-1))} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-band">
                                                <Icon name={chevronLeft} size={18} />
                                        </button>
                                        <button onClick={() => onMonth(addMonth(1))} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-band">
                                                <Icon name={chevronRight} size={18} />
                                        </button>
                                </div>
                        </div>
                        <div className="mt-2 flex">
                                {DOW.map((d) => (
                                        <span key={d} className="flex h-9 w-9 items-center justify-center text-[12px] text-mute">
                                                {d}
                                        </span>
                                ))}
                        </div>
                        {rows.map((row, i) => (
                                <div key={i} className="flex">
                                        {row.map((d) => (
                                                <button key={d} onClick={() => onPick(d)} className={`flex h-9 w-9 items-center justify-center rounded-full text-[12px] hover:bg-band ${cls(d)}`}>
                                                        {dayOf(d)}
                                                </button>
                                        ))}
                                </div>
                        ))}
                </div>
        )
}
