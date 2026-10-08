import { useClient } from '../../../share/react'
import { Drop } from '../../../share/atoms/drop'
import { Icon } from '../../../share/atoms/icon'
import { icons } from '../icons'
import { usePoint } from '../atoms'
import { useShell } from '../context'
import { Row } from './row'
import type { Item } from '../../../share/atoms/types'
import type { RowProps } from './row'
export interface MoreProps {
        id: string
        items: Item[]
        pick: (m: Item) => void
        cls?: string
        btn?: string
        size?: number
}
export interface LeafProps extends Omit<RowProps, 'rclick' | 'children'> {
        id: string
        items: Item[]
        pick: (m: Item) => void
}
export const More = ({ id, items, pick, cls = 'hidden md:flex', btn = 'h-8 w-8 hover:bg-line', size = 16 }: MoreProps) => {
        const { ui } = useShell()
        const { shellMenu } = useClient(ui.ai)
        const point = usePoint()
        return (
                <span data-ghost-hide="" className={`relative shrink-0 ${cls}`}>
                        <button onClick={ui.flip(id)} className={`flex cursor-pointer items-center justify-center rounded-full text-mute ${btn}`}>
                                <Icon name={icons.moreVert} size={size} />
                        </button>
                        {shellMenu === id && <Drop point={point} items={items} pick={pick} />}
                </span>
        )
}
export const Leaf = ({ id, items, pick, ...row }: LeafProps) => {
        const { ui } = useShell()
        return (
                <Row {...row} rclick={ui.context(id)}>
                        <More id={id} items={items} pick={pick} />
                </Row>
        )
}
