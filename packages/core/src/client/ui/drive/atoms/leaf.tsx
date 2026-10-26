import { More as MoreAtom } from '../../utils/atoms'
import { useClient } from '../../utils/client'
import { usePoint } from '../atoms'
import { useShell } from '../context'
import { Row } from './row'
import type { RowProps } from './row'
import type { Item } from '../../utils/atoms'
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
export const More = ({ id, items, pick, cls, btn, size }: MoreProps) => {
        const { ui } = useShell()
        const { shellMenu } = useClient(ui.ai)
        const point = usePoint()
        return <MoreAtom items={items} pick={pick} open={shellMenu === id} flip={ui.flip(id)} point={point} cls={cls} btn={btn} size={size} />
}
export const Leaf = ({ id, items, pick, ...row }: LeafProps) => {
        const { ui } = useShell()
        return (
                <Row {...row} rclick={ui.context(id)}>
                        <More id={id} items={items} pick={pick} />
                </Row>
        )
}
