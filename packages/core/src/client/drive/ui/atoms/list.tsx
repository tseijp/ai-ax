import { useClient } from '../../../share/react'
import { Icon } from '../../../share/atoms/icon'
import { icons } from '../icons'
import { heads } from '../const'
import { rowMenuOf } from '../menus'
import { tick, tickAll, useChecked } from '../atoms'
import { useShell } from '../context'
import { kindOf, marks, targetOf } from '../utils/rows'
import { Label, Tile } from './card'
import { More } from './leaf'
import type { ReactNode } from 'react'
import type { Entry } from '../../types'
const Check = ({ on, click }: { on?: boolean; click?: (e: any) => void }) => (
        <button data-ghost-hide="" onClick={click} className={`mr-2.5 hidden h-[18px] w-[18px] shrink-0 cursor-pointer items-center justify-center rounded-md border md:flex ${on ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}>
                {on && <Icon name={icons.check} size={14} />}
        </button>
)
const Cell = ({ i, children }: { i: number; children: ReactNode }) => (
        <div {...(i > 0 ? { 'data-ghost-hide': '' } : {})} className={`min-w-0 items-center ${i === 0 ? 'flex' : 'hidden md:flex'}`} style={{ flexGrow: heads[i].grow, flexBasis: 0 }}>
                {children}
        </div>
)
const Line = ({ e }: { e: Entry }) => {
        const { ui, spec } = useShell()
        const { picked } = useClient(ui.ai)
        const checked = useChecked()
        const id = `row:${e.id}`
        return (
                <div ref={(e.trashed ? undefined : ui.grab(e.id, 'list')) as any} {...marks(targetOf(e))} onClick={ui.selectRow(e)} onDoubleClick={ui.openFile(e)} onContextMenu={ui.context(id)} className={`relative flex cursor-pointer items-center border-b border-line py-3 pl-2.5 pr-1 hover:bg-pale ${picked === e.id ? 'bg-band' : ''}`}>
                        <Check on={checked.includes(e.id)} click={tick(e.id)} />
                        <Cell i={0}>
                                <Tile k={kindOf(spec.kinds, e)} />
                                <Label e={e} cls="ml-2 flex-1" />
                        </Cell>
                        <Cell i={1}>
                                <span className="truncate text-[14px] text-mute">{e.owner}</span>
                        </Cell>
                        <Cell i={2}>
                                <span className="truncate text-[14px] text-mute">{e.date}</span>
                        </Cell>
                        <More id={id} items={rowMenuOf(e)} pick={ui.pickRow(e)} cls="flex" btn="h-6 w-6 hover:bg-band" size={24} />
                </div>
        )
}
export const ListView = ({ rows }: { rows: Entry[] }) => {
        const checked = useChecked()
        return (
                <div className="mt-3">
                        <div className="hidden items-center rounded-2xl bg-pale py-2.5 pl-2.5 pr-1 text-[10px] text-mute md:flex">
                                <Check on={rows.length > 0 && rows.every((r) => checked.includes(r.id))} click={tickAll(rows.map((r) => r.id))} />
                                {heads.map((h, i) => (
                                        <Cell key={h.id} i={i}>
                                                {h.label}
                                        </Cell>
                                ))}
                                <span className="w-6 shrink-0" />
                        </div>
                        <div className="md:mt-1">
                                {rows.map((e) => (
                                        <Line key={e.id} e={e} />
                                ))}
                        </div>
                </div>
        )
}
