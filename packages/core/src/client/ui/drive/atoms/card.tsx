import { Icon } from '../../utils/atoms'
import { icons } from '../icons'
import { typeOf } from '../entry'
import type { ReactNode } from 'react'
import type { Entry, Kind } from '../types'
export interface EntryProps {
        e: Entry
        k: Kind
        on: boolean
        dragRef?: any
        marks: object
        click: (ev: any) => void
        dclick: (ev: any) => void
        rclick: (ev: any) => void
        children: ReactNode
}
export const btnOf = (sm?: boolean) => (sm ? 'h-[18px] w-[18px]' : 'h-6 w-6')
export const Meta = ({ e, cls = '' }: { e: Entry; cls?: string }) => {
        if (e.size === '—') return null
        return (
                <p className={`flex min-w-0 items-center gap-2 text-mute ${cls}`}>
                        <span className="shrink-0">{e.size}</span>
                        {typeOf(e) !== '' && <span className="h-2.5 w-px shrink-0 bg-edge" />}
                        {typeOf(e) !== '' && <span className="truncate">{typeOf(e)}</span>}
                </p>
        )
}
export const Tile = ({ k, sm }: { k: Kind; sm?: boolean }) => (
        <span className={`flex shrink-0 items-center justify-center bg-band ${sm ? 'h-7 w-7 rounded-md' : 'h-9 w-9 rounded-lg'}`}>
                <Icon name={k.icon} size={sm ? 16 : 20} color={k.color} />
        </span>
)
export const Label = ({ e, cls = '' }: { e: Entry; cls?: string }) => (
        <div className={`min-w-0 ${cls}`}>
                <p className="flex items-center gap-1 text-[14px] leading-[17px]">
                        <span className="truncate">{e.name}</span>
                        {e.pinned && <Icon name={icons.keepFill} size={14} className="shrink-0 text-mute" />}
                </p>
                <Meta e={e} cls="mt-1 text-[12px] leading-[15px]" />
        </div>
)
export const ItemCard = ({ e, k, on, sm, dragRef, marks, click, dclick, rclick, pin, children }: EntryProps & { sm?: boolean; pin: (ev: any) => void }) => (
        <div ref={dragRef} {...marks} onClick={click} onDoubleClick={dclick} onContextMenu={rclick} className={`relative flex cursor-pointer items-start gap-3 rounded-xl border border-edge bg-white pt-3 pr-2 pb-3 pl-3 hover:bg-pale ${on ? 'bg-band' : ''}`}>
                <Tile k={k} sm={sm} />
                <Label e={e} cls="flex-1" />
                {!e.trashed && (
                        <button data-ghost-hide="" onClick={pin} className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-band ${btnOf(sm)} ${e.pinned ? 'text-ink' : 'text-mute'}`}>
                                <Icon name={e.pinned ? icons.keepFill : icons.keep} size={sm ? 18 : 20} />
                        </button>
                )}
                {children}
        </div>
)
