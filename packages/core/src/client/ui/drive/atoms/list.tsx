import { Icon } from '../../utils/atoms'
import { icons } from '../icons'
import { heads } from '../const'
import { Label, Tile } from './card'
import type { ReactNode } from 'react'
import type { EntryProps } from './card'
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
export const Line = ({ e, k, on, checked, tick, dragRef, marks, click, dclick, rclick, children }: EntryProps & { checked: boolean; tick: (ev: any) => void }) => (
        <div ref={dragRef} {...marks} onClick={click} onDoubleClick={dclick} onContextMenu={rclick} className={`relative flex cursor-pointer items-center border-b border-line py-3 px-2.5 hover:bg-pale ${on ? 'bg-band' : ''}`}>
                <Check on={checked} click={tick} />
                <Cell i={0}>
                        <Tile k={k} />
                        <Label e={e} cls="ml-2 flex-1" />
                </Cell>
                <Cell i={1}>
                        <span className="truncate text-[14px] text-mute">{e.owner}</span>
                </Cell>
                <Cell i={2}>
                        <span className="truncate text-[14px] text-mute">{e.date}</span>
                </Cell>
                {children}
        </div>
)
export const ListView = ({ all, tickAll, children }: { all: boolean; tickAll: (e: any) => void; children: ReactNode }) => (
        <div className="mt-3">
                <div className="hidden items-center rounded-2xl bg-pale py-2.5 pl-2.5 pr-1 text-[10px] text-mute md:flex">
                        <Check on={all} click={tickAll} />
                        {heads.map((h, i) => (
                                <Cell key={h.id} i={i}>
                                        {h.label}
                                </Cell>
                        ))}
                        <span className="w-6 shrink-0" />
                </div>
                <div className="md:mt-1">{children}</div>
        </div>
)
