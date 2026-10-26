import { useClient } from '../../utils/client'
import { Drop, Icon, check } from '../../utils/atoms'
import { DOW, addDays, dayOf, iso, todayIso } from '../utils/date'
import { todayItem, viewMenu } from '../const'
import { arrowBack, arrowForward, chevronLeft, chevronRight } from '../icons'
import type { Item } from '../../utils/atoms'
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
import type { Scope } from '../context'
export const createPick = (scope: Scope, _parts: any) => {
        const { ai } = scope
        const Period = ({ flip, menu, close }: { flip: (id: string) => (e: any) => void; menu: string; close: () => void }) => {
                const view = useClient(ai).view
                const cur = viewMenu.find((v) => v.id === view) ?? viewMenu[1]
                const items: Item[] = [todayItem, ...viewMenu.map((v, i) => (i === 0 ? { ...v, top: true } : v))]
                const pick = (m: Item) => {
                        close()
                        if (m.id === 'today') return void ai.set_date({ date: '' })
                        void ai.set_view({ view: m.id })
                }
                return (
                        <div className="relative flex h-8 items-center overflow-visible rounded-lg border border-edge">
                                <button onClick={() => void ai.shift_date({ dir: 'prev' })} className="flex h-full w-7 items-center justify-center text-mute hover:bg-pale">
                                        <Icon name={arrowBack} size={18} />
                                </button>
                                <button onClick={flip('plan:view')} className="h-full border-x border-edge px-2 text-[12px] hover:bg-pale">
                                        {cur.label}
                                </button>
                                <button onClick={() => void ai.shift_date({ dir: 'next' })} className="flex h-full w-7 items-center justify-center text-mute hover:bg-pale">
                                        <Icon name={arrowForward} size={18} />
                                </button>
                                {menu === 'plan:view' && <Drop align="left" cls="w-40" items={items} value={view} pick={pick} check={check} />}
                        </div>
                )
        }
        return { Period }
}
