import type { ReactNode } from 'react'
import type { Item } from '../utils/atoms'
export interface NavLink {
        id: string
        icon?: string
        label?: string
        title?: string
        kids?: NavLink[]
}
export interface Kind {
        icon: string
        color: string
        label?: string
}
export interface Brand {
        icon: string
        color: string
        label: string
}
export interface Expand {
        label: string
        icon: string
        on: boolean
        click: () => void
        gallery?: () => Item[]
}
export interface Intent {
        name: string
        input?: object
}
export interface ShellInput {
        blank?: string
        create?: string
        onClose?: () => void
        intents?: Record<string, Intent>
        insert?: (m: Item) => void
        fallback?: (m: Item) => Intent | undefined
        onPage?: (m: Item) => boolean
}
export interface ShellSpec {
        brand: Brand
        kinds?: Record<string, Kind>
        links: NavLink[]
        cards: Item[] | (() => Item[])
        help: string[]
        user?: ReactNode
        agent?: ReactNode
        popup: Item[] | (() => Item[] | ReactNode)
        leaf: () => ReactNode
        editor: () => ReactNode
        title?: () => ReactNode
        head?: () => ReactNode
        cover?: () => ReactNode
        expand?: () => Expand
        extra?: () => ReactNode
        foot?: ReactNode
}
export interface ChipDef {
        id: string
        label: string
        fixed?: boolean
}
export interface ViewSwitch {
        items: { id: string; icon: string }[]
        value: string
        pick: (id: string) => void
}
export interface SearchBox {
        value: string
        set: (value: string) => void
        placeholder?: string
}
