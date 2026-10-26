import { useClient } from '../../utils/client'
import { Icon, check } from '../../utils/atoms'
import { blankLabel, choosy, fmt, hueOf, parts as partsOf } from '../../excel'
import { fieldLabel } from '../const'
import type { FieldProps } from '../types'
import type { Scope } from '../context'
export const createField = (scope: Scope, parts: any) => {
        const { ai, f, ui } = scope
        const Choice = ({ el, value, set, live }: { el: any; value: string; set: (v: string) => void; live: boolean }) => {
                const list = partsOf(value)
                const options: string[] = el.options ?? []
                const toggle = (o: string) => (el.field === 'multi' ? set(list.includes(o) ? list.filter((x) => x !== o).join(', ') : [...list, o].join(', ')) : set(value === o ? '' : o))
                if (el.field === 'select' && live)
                        return (
                                <select value={value} onChange={(e) => set(e.target.value)} className="h-9 w-full rounded-lg border border-edge bg-white px-2 text-[14px] outline-none">
                                        <option value="">{blankLabel}</option>
                                        {options.map((o) => (
                                                <option key={o} value={o}>
                                                        {o}
                                                </option>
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
                const ph = el.title || fieldLabel[k]
                if (k === 'number') return <input disabled={!live} type="number" value={value} placeholder={ph} onChange={(e) => set(e.target.value)} className={`${cls} h-9 text-right`} />
                if (k === 'date') return <input disabled={!live} type="date" value={value} onChange={(e) => set(e.target.value)} className={`${cls} h-9`} />
                if (k === 'datetime') return <input disabled={!live} type="datetime-local" value={value} onChange={(e) => set(e.target.value)} className={`${cls} h-9`} />
                if (k === 'time') return <input disabled={!live} type="time" value={value} onChange={(e) => set(e.target.value)} className={`${cls} h-9`} />
                if (k === 'link') return <input disabled={!live} type="url" value={value} placeholder={ph || 'https://'} onChange={(e) => set(e.target.value)} className={`${cls} h-9`} />
                if (k === 'check')
                        return (
                                <button disabled={!live} onClick={() => set(value === 'true' ? 'false' : 'true')} className="flex items-center gap-2 text-[14px]">
                                        <span className={`flex h-[18px] w-[18px] items-center justify-center rounded-[2px] border ${value === 'true' ? 'border-ink bg-ink text-white' : 'border-edge bg-white'}`}>{value === 'true' && <Icon name={check} size={14} />}</span>
                                        {ph}
                                </button>
                        )
                if (k === 'table') return <textarea disabled={!live} rows={el.rows ?? 4} value={value} placeholder={`${ph} (1 行 1 件、カンマ区切り)`} onChange={(e) => set(e.target.value)} className={`${cls} resize-y py-2 font-mono text-[12px]`} />
                return <input disabled={!live} value={value} placeholder={ph} onChange={(e) => set(e.target.value)} className={`${cls} h-9`} />
        }
        const FieldView = ({ el, itemKey, pid, row, live, selected, pick }: FieldProps) => {
                useClient(ai)
                const r = row ? f.row(row, pid) : undefined
                const value = r ? f.valueOf(r, { id: el.id, kind: el.field }, pid) : ''
                const set = (v: string) => void ai.set_value({ row, field: el.id, value: v, page: pid })
                const draft = (e: any) => {
                        if (row !== '' || !live) return
                        e.stopPropagation()
                        void ai.add_row({ page: pid }).then(() => void ai.set_select({ id: itemKey }))
                }
                const k = el.field
                if (k === 'created' || k === 'updated')
                        return (
                                <div data-body className="flex flex-col py-1 text-[14px] text-mute" onClick={pick}>
                                        {r ? fmt('datetime', value) : fieldLabel[k]}
                                </div>
                        )
                if (k === 'text')
                        return (
                                <div data-body className="min-h-[46px] w-full cursor-text py-2" onClick={pick} onPointerDownCapture={draft}>
                                        <ui.Rich path={f.richPath(row, el.id, pid)} live={live && row !== '' && selected} placeholder={el.title || fieldLabel.text} />
                                </div>
                        )
                return (
                        <div data-body className="flex w-full flex-col py-1" onClick={live ? pick : undefined} onPointerDownCapture={draft}>
                                {choosy(k) ? <Choice el={el} value={value} set={set} live={live && row !== ''} /> : <Input el={el} value={value} set={set} live={live && row !== ''} />}
                                {el.unit && <span className="mt-1 text-[12px] text-mute">{el.unit}</span>}
                                {el.hint && <span className="mt-1 text-[12px] text-mute">{el.hint}</span>}
                        </div>
                )
        }
        return { FieldView }
}
