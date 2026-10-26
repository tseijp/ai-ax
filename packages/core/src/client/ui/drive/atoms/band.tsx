import { Icon } from '../../utils/atoms'
import { grid } from '../const'
import { icons } from '../icons'
import type { ReactNode } from 'react'
import type { Item } from '../../utils/atoms'
export interface BandProps {
        cards: Item[]
        click: (card: Item) => (e: any) => void
        popup: (card: Item) => ReactNode
        count?: number
}
export const Strip = ({ count, min, cls = '', children }: { count: number; min: number; cls?: string; children: ReactNode }) => (
        <div className={`grid gap-4 overflow-x-auto ${cls}`} style={{ gridTemplateColumns: `repeat(${count}, minmax(${min}px, 1fr))` }}>
                {children}
        </div>
)
const CardPc = ({ c, click }: { c: Item; click: (e: any) => void }) => (
        <button onClick={click} className="relative flex h-full w-full cursor-pointer flex-col items-start rounded-xl border border-edge bg-white p-3 text-left hover:bg-pale">
                <span className="flex h-[30px] w-[30px] items-center justify-center rounded-md bg-band">
                        <Icon name={c.icon ?? ''} size={18} color={c.color} />
                </span>
                <Icon name={icons.add} size={16} className="absolute right-3 top-3 text-mute" />
                <span className="mt-2 w-full truncate text-[14px] leading-[17px]">{c.label}</span>
        </button>
)
const CardSp = ({ c, click }: { c: Item; click: (e: any) => void }) => (
        <button onClick={click} className="flex h-12 w-full cursor-pointer items-center gap-3 rounded-xl border border-edge bg-white px-4 text-left hover:bg-pale">
                <Icon name={c.icon ?? ''} size={18} color={c.color} />
                <span className="truncate">{c.label}</span>
                <Icon name={icons.add} size={16} className="ml-auto shrink-0 text-mute" />
        </button>
)
export const Cards = ({ cards, click, popup, count = 4 }: BandProps) => (
        <>
                <Strip count={count} min={grid.card} cls="hidden md:grid">
                        {cards.map((c) => (
                                <div key={c.id} className="relative">
                                        <CardPc c={c} click={click(c)} />
                                        {popup(c)}
                                </div>
                        ))}
                </Strip>
                <div className="flex flex-col gap-2 md:hidden">
                        {cards.map((c) => (
                                <div key={c.id} className="relative">
                                        <CardSp c={c} click={click(c)} />
                                        {popup(c)}
                                </div>
                        ))}
                </div>
        </>
)
export const Band = (props: BandProps) => (
        <section className="relative shrink-0 px-4 pt-3 md:pl-7 md:pr-9">
                <Cards {...props} />
        </section>
)
export const Gallery = (props: BandProps) => (
        <section className="flex-1 px-4 pb-10 pt-3 md:pl-7 md:pr-9">
                <Cards {...props} />
        </section>
)
