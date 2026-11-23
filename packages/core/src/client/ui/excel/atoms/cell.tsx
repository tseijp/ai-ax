import { Icon, arrowDropDown, check } from '../../utils/atoms'
import { choosy, hueOf } from '../const'
import { alignOf, fmt, parts } from '../utils/values'
import { openInNew } from '../icons'
import type { ColDef } from '../types'
export interface TdProps {
        col: ColDef | undefined
        value: string
        anchor: boolean
        ranged: boolean
        head: boolean
        width: number
        onDown: (e: any) => void
        onEnter: () => void
        onDouble: () => void
        onMenu: (e: any) => void
        onChip: (e: any) => void
        onToggle: () => void
        custom?: any
}
const Chip = ({ value, options, multi, onChip }: { value: string; options: string[]; multi: boolean; onChip: (e: any) => void }) => {
        const list = multi ? parts(value) : value ? [value] : []
        return (
                <button className="flex h-[22px] w-full min-w-0 items-center gap-1 overflow-hidden" onClick={onChip}>
                        {list.map((v) => (
                                <span key={v} className="flex h-full items-center gap-1 truncate rounded-full px-2 text-[12px]" style={{ background: hueOf(v, options).bg, color: hueOf(v, options).ink }}>
                                        {v}
                                </span>
                        ))}
                        <Icon name={arrowDropDown} size={16} className="ml-auto shrink-0 text-mute" />
                </button>
        )
}
export const Td = ({ col, value, anchor, ranged, head, width, onDown, onEnter, onDouble, onMenu, onChip, onToggle, custom }: TdProps) => {
        const kind = custom !== undefined ? 'custom' : head ? 'text' : (col?.kind ?? 'text')
        const chip = !head && choosy(kind)
        const al = head ? 'left' : alignOf(kind)
        const cls = `relative flex shrink-0 items-center overflow-hidden border-b border-r border-line px-1.5 text-[13px] ${ranged ? 'bg-[#e8f0fe]' : head ? 'bg-band font-bold text-mute' : 'bg-white'} ${anchor ? 'outline-2 -outline-offset-2 outline-ink z-10' : ''} ${al === 'right' ? 'justify-end' : al === 'center' ? 'justify-center' : ''}`
        return (
                <div className={cls} style={{ width }} onMouseDown={onDown} onMouseEnter={onEnter} onDoubleClick={onDouble} onContextMenu={onMenu}>
                        {kind === 'custom' && <div className="flex h-full min-w-0 flex-1 items-center">{custom}</div>}
                        {chip && <Chip value={value} options={col?.options ?? []} multi={kind === 'multi'} onChip={onChip} />}
                        {!chip && kind === 'check' && (
                                <button onClick={onToggle} className={`flex h-[14px] w-[14px] items-center justify-center rounded-[2px] border ${value === 'true' ? 'border-ink bg-ink text-white' : 'border-edge bg-white'}`}>
                                        {value === 'true' && <Icon name={check} size={12} />}
                                </button>
                        )}
                        {!chip && kind === 'link' && value && (
                                <a href={value} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-1 truncate text-[#0957d0] underline" onClick={(e) => e.stopPropagation()}>
                                        <span className="truncate">{value}</span>
                                        <Icon name={openInNew} size={12} />
                                </a>
                        )}
                        {!chip && kind !== 'check' && kind !== 'custom' && !(kind === 'link' && value) && <span className={`truncate ${kind === 'date' || kind === 'datetime' ? 'text-[#0957d0]' : ''}`}>{fmt(kind, value)}</span>}
                        {head && col && col.kind !== 'text' && (
                                <button onClick={onMenu} className="ml-auto shrink-0 text-mute">
                                        <Icon name={arrowDropDown} size={16} />
                                </button>
                        )}
                        {anchor && <span className="absolute -bottom-[3px] -right-[3px] z-20 h-[7px] w-[7px] rounded-full border border-white bg-ink" />}
                </div>
        )
}
export const Editor = ({ value, kind, width, onCommit, onCancel }: { value: string; kind: string; width: number; onCommit: (v: string, move: number) => void; onCancel: () => void }) => {
        const type = kind === 'date' ? 'date' : kind === 'datetime' ? 'datetime-local' : kind === 'time' ? 'time' : kind === 'number' || kind === 'yen' || kind === 'percent' ? 'number' : 'text'
        return (
                <input
                        autoFocus
                        type={type}
                        defaultValue={value}
                        className="absolute inset-0 z-30 h-full border-2 border-ink bg-white px-1 text-[13px] outline-none"
                        style={{ width }}
                        onMouseDown={(e) => e.stopPropagation()}
                        onKeyDown={(e: any) => {
                                e.stopPropagation()
                                if (e.nativeEvent?.isComposing) return
                                if (e.key === 'Enter') onCommit(e.target.value, 1)
                                if (e.key === 'Tab') (e.preventDefault(), onCommit(e.target.value, 0))
                                if (e.key === 'Escape') onCancel()
                        }}
                        onBlur={(e: any) => onCommit(e.target.value, 0)}
                />
        )
}
