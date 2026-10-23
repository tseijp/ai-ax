import { createContext, useContext } from 'react'
import { useClient } from '../../utils/react'
import { Icon, check } from '../../utils/atoms'
import { blankLabel, choosy, fmt, hueOf, parts as partsOf } from '../../excel'
import { fieldLabel } from '../const'
import type { FieldProps } from '../types'
export const RowContext = createContext('')
import type { Scope } from '../context'
export const createField = (scope: Scope, parts: any) => {
        const { ai, f } = scope
        const Label = ({ el }: { el: any }) => (
                <span className="mb-1 flex items-center gap-1 text-[12px] text-mute">
                        {el.title}
                        {el.required && <span className="text-[#c5221f]">*</span>}
                </span>
        )
        const Choice = ({ el, value, set, live }: { el: any; value: string; set: (v: string) => void; live: boolean }) => {
                const list = partsOf(value)
                const options: string[] = el.options ?? []
                const toggle = (o: string) => (el.field === 'multi' ? set(list.includes(o) ? list.filter((x) => x !== o).join(', ') : [...list, o].join(', ')) : set(value === o ? '' : o))
                if (el.field === 'select' && live)
                        return (
                                <select value={value} onChange={(e) => set(e.target.value)} className="h-9 w-full rounded-lg border border-edge bg-white px-2 text-[14px] outline-none">
                                        <option value="">{blankLabel}</option>
                                        {options.map((o) => (
                                                <option key={o} value={o}>{o}</option>
                                        ))}
                                </select>
                        )
                return (
                        <div className="flex flex-wrap gap-1.5">
                                {options.map((o) => {
                                        const on = list.includes(o)
                                        const hue = hueOf(o, options)
                                        return (
                                                <button key={o} disabled={!live} onClick={() => toggle(o)} className={`flex h-7 items-center gap-1 rounded-full border px-2.5 text-[12px] ${on ? '' : 'border-edge bg-white text-mute'}`} style={on ? { background: hue.bg, color: hue.ink, borderColor: hue.ink } : undefined}>
                                                        {on && <Icon name={check} size={12} />}
                                                        {o}
                                                </button>
                                        )
                                })}
                        </div>
                )
        }
        const Input = ({ el, value, set, live }: { el: any; value: string; set: (v: string) => void; live: boolean }) => {
                const cls = 'w-full rounded-lg border border-edge bg-white px-3 text-[14px] outline-none focus:border-ink disabled:bg-pale'
                const k = el.field
                if (k === 'text') return <textarea disabled={!live} rows={el.rows ?? 3} value={value} onChange={(e) => set(e.target.value)} className={`${cls} resize-y py-2`} />
                if (k === 'number') return <input disabled={!live} type="number" value={value} onChange={(e) => set(e.target.value)} className={`${cls} h-9 text-right`} />
                if (k === 'date') return <input disabled={!live} type="date" value={value} onChange={(e) => set(e.target.value)} className={`${cls} h-9`} />
                if (k === 'datetime') return <input disabled={!live} type="datetime-local" value={value} onChange={(e) => set(e.target.value)} className={`${cls} h-9`} />
                if (k === 'time') return <input disabled={!live} type="time" value={value} onChange={(e) => set(e.target.value)} className={`${cls} h-9`} />
                if (k === 'link') return <input disabled={!live} type="url" value={value} placeholder="https://" onChange={(e) => set(e.target.value)} className={`${cls} h-9`} />
                if (k === 'lookup') return <input disabled={!live} list={`lookup-${el.id}`} value={value} onChange={(e) => set(e.target.value)} className={`${cls} h-9`} />
                if (k === 'check')
                        return (
                                <button disabled={!live} onClick={() => set(value === 'true' ? 'false' : 'true')} className="flex items-center gap-2 text-[14px]">
                                        <span className={`flex h-[18px] w-[18px] items-center justify-center rounded-[2px] border ${value === 'true' ? 'border-ink bg-ink text-white' : 'border-edge bg-white'}`}>{value === 'true' && <Icon name={check} size={14} />}</span>
                                        {el.title}
                                </button>
                        )
                if (k === 'table') return <textarea disabled={!live} rows={el.rows ?? 4} value={value} placeholder="1 行 1 件、カンマ区切り" onChange={(e) => set(e.target.value)} className={`${cls} resize-y py-2 font-mono text-[12px]`} />
                return <input disabled={!live} value={value} onChange={(e) => set(e.target.value)} className={`${cls} h-9`} />
        }
        const FieldView = ({ el, pid, live, pick }: FieldProps) => {
                const rid = useContext(RowContext)
                useClient(ai)
                const r = rid ? f.row(rid, pid) : undefined
                const filling = !!r
                const value = r ? f.valueOf(r, { id: el.id, kind: el.field }) : ''
                const set = (v: string) => rid && void ai.set_value({ row: rid, field: el.id, value: v, page: pid })
                const k = el.field
                if (k === 'hr') return <div data-body className="my-3 w-full border-t border-edge" onClick={pick} />
                if (k === 'space') return <div data-body className="w-full" style={{ height: el.height ?? 24 }} onClick={pick} />
                if (k === 'label')
                        return (
                                <div data-body className="py-1 text-[14px] font-bold" onClick={pick}>
                                        {el.title}
                                </div>
                        )
                if (k === 'created' || k === 'updated')
                        return (
                                <div data-body className="flex flex-col py-1" onClick={pick}>
                                        <Label el={el} />
                                        <span className="text-[14px] text-mute">{r ? fmt('datetime', value) : fieldLabel[k]}</span>
                                </div>
                        )
                return (
                        <div data-body className="flex w-full flex-col py-1" onClick={live ? pick : undefined}>
                                {k !== 'check' && <Label el={el} />}
                                {choosy(k) ? <Choice el={el} value={value} set={set} live={filling} /> : <Input el={el} value={value} set={set} live={filling} />}
                                {el.unit && <span className="mt-1 text-[12px] text-mute">{el.unit}</span>}
                                {el.hint && <span className="mt-1 text-[12px] text-mute">{el.hint}</span>}
                                {!filling && live && <span className="mt-1 text-[11px] text-mute">{fieldLabel[k]}</span>}
                        </div>
                )
        }
        return { FieldView }
}
