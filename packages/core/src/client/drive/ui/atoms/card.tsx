import { useClient } from '../../../share/react'
import { Icon } from '../../../share/atoms/icon'
import { icons } from '../icons'
import { useShell } from '../context'
import { kindOf, marks, targetOf } from '../utils/rows'
import { rowMenuOf } from '../menus'
import { More } from './leaf'
import { typeOf } from '../../utils/filter'
import type { Entry } from '../../types'
import type { Kind } from '../types'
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
        <span className={`flex shrink-0 items-center justify-center bg-band ${sm ? 'mt-1 h-7 w-7 rounded-md' : 'h-9 w-9 rounded-lg'}`}>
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
export const ItemCard = ({ e, sm, zone }: { e: Entry; sm?: boolean; zone: string }) => {
        const { ui, spec } = useShell()
        const { picked } = useClient(ui.ai)
        const id = `${zone}:${e.id}`
        const btn = sm ? 'h-[18px] w-[18px]' : 'h-6 w-6'
        return (
                <div ref={(e.trashed ? undefined : ui.grab(e.id, zone)) as any} {...marks(targetOf(e))} onClick={ui.selectRow(e)} onDoubleClick={ui.openFile(e)} onContextMenu={ui.context(id)} className={`relative flex cursor-pointer items-start gap-3 rounded-xl border border-edge bg-white pb-3 pl-3 pr-2 pt-3 hover:bg-pale ${picked === e.id ? 'bg-band' : ''}`}>
                        <Tile k={kindOf(spec.kinds, e)} sm={sm} />
                        <Label e={e} cls="flex-1" />
                        {!e.trashed && (
                                <button data-ghost-hide="" onClick={ui.pin(e)} className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-band ${btn} ${e.pinned ? 'text-ink' : 'text-mute'}`}>
                                        <Icon name={e.pinned ? icons.keepFill : icons.keep} size={sm ? 18 : 20} />
                                </button>
                        )}
                        <More id={id} items={rowMenuOf(e)} pick={ui.pickRow(e)} cls="flex" btn={`${btn} hover:bg-band`} size={sm ? 18 : 24} />
                </div>
        )
}
