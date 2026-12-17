import { Print } from './print'
import type { ReactNode } from 'react'

interface ColsProps {
        children?: ReactNode
}

interface ItemProps {
        title: string
        children?: ReactNode
}

export const Cols = ({ children }: ColsProps) => <Print className="ax-cols">{children}</Print>

export const Item = ({ title, children }: ItemProps) => (
        <div className="ax-item">
                <h3>{title}</h3>
                <div className="ax-text">{children}</div>
        </div>
)
