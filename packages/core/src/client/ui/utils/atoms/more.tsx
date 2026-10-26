import { Drop } from './drop'
import { Icon } from './icon'
import { moreVert } from './utils/icons'
import type { Item, Point } from './types'
export interface MoreProps {
        items: Item[]
        pick: (m: Item) => void
        open: boolean
        flip: (e: any) => void
        point?: Point | null
        cls?: string
        btn?: string
        size?: number
}
export const More = ({ items, pick, open, flip, point, cls = 'hidden md:flex', btn = 'h-8 w-8 hover:bg-line', size = 16 }: MoreProps) => (
        <span data-ghost-hide="" className={`relative shrink-0 ${cls}`}>
                <button onClick={flip} className={`flex cursor-pointer items-center justify-center rounded-full text-mute ${btn}`}>
                        <Icon name={moreVert} size={size} />
                </button>
                {open && <Drop point={point} items={items} pick={pick} />}
        </span>
)
