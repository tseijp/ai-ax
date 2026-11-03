import { useRef, useState } from 'react'
import { check as checkIcon } from './utils/icons'
import { Icon, stop } from './icon'
import { place } from './place'
import type { ReactNode } from 'react'
import type { Item, Placed, Point } from './types'
export interface PopProps {
        items?: Item[]
        value?: string
        pick?: (item: Item) => void
        align?: 'left' | 'right'
        cls?: string
        point?: Point | null
        check?: string
        children?: ReactNode
}
const Desc = ({ m, value, check }: { m: Item; value?: string; check: string }) => (
        <>
                <span className="flex min-w-0 flex-1 flex-col items-start">
                        <span className="truncate">{m.label}</span>
                        <span className="truncate text-[12px] text-mute">{m.desc}</span>
                </span>
                {value === m.id && <Icon name={check} size={18} color="#4185f4" />}
        </>
)
const Line = ({ m, value, check, lead }: { m: Item; value?: string; check: string; lead: boolean }) => (
        <>
                {value === m.id && <Icon name={check} size={18} />}
                {value !== m.id && m.icon && <Icon name={m.icon} size={18} color={m.color} className={m.color ? '' : 'text-mute'} />}
                {value !== m.id && !m.icon && lead && <span className="w-[18px] shrink-0" />}
                <span className="truncate">{m.label}</span>
                {m.tail && <Icon name={m.tail} size={18} className="ml-auto shrink-0 text-ink" />}
        </>
)
export const Pop = ({ cls = '', items = [], value, pick, style, check = checkIcon, children }: PopProps & { style?: any }) => {
        const lead = items.some((m) => !!m.icon || m.id === value)
        return (
                <div className={`absolute z-50 rounded-xl border border-line bg-white py-2 text-ink shadow-[0_8px_24px_rgba(0,0,0,0.12)] ${cls}`} style={style} onClick={stop}>
                        {children ??
                                items.map((m) => (
                                        <div key={m.id} className={m.top ? 'mt-2 border-t border-line pt-2' : ''}>
                                                <button disabled={m.disabled} onClick={() => pick?.(m)} className={`flex w-full items-center gap-3 px-4 text-left hover:bg-pale disabled:pointer-events-none disabled:opacity-40 ${m.desc ? 'py-2' : 'h-11'}`}>
                                                        {m.desc ? <Desc m={m} value={value} check={check} /> : <Line m={m} value={value} check={check} lead={lead} />}
                                                </button>
                                        </div>
                                ))}
                </div>
        )
}
export const Drop = ({ items, value, pick, align = 'right', cls = 'w-72', point, check = checkIcon, children }: PopProps) => {
        const ref = useRef<HTMLSpanElement>(null)
        const [at, setAt] = useState<Placed | null>(null)
        const measure = (box: HTMLDivElement | null) => {
                const next = box ? place(ref.current?.parentElement, box.firstElementChild, { align, point }) : null
                if (!next) return
                if (at && at.x === next.x && at.y === next.y && at.h === next.h) return
                setAt(next)
        }
        return (
                <>
                        <span ref={ref} className="absolute h-0 w-0" />
                        <div ref={measure} className="fixed z-50" style={at ? { left: at.x, top: at.y } : { left: 0, top: 0, opacity: 0 }}>
                                <Pop cls={`left-0 top-0 overflow-y-auto ${cls}`} style={{ maxHeight: at?.h ?? window.innerHeight - 16 }} items={items} value={value} pick={pick} check={check}>
                                        {children}
                                </Pop>
                        </div>
                </>
        )
}
