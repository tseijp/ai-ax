import type { ReactNode } from 'react'
import type { Item } from '../share/types'
import type { Shell } from './shell'
export interface NavLink {
        id: string
        icon: string
        label: string
        tree?: string
        drop?: string
        from?: string
        menu?: string
}
export interface Kind {
        icon: string
        color: string
}
export interface Expand {
        label: string
        icon: string
        on: boolean
        click: () => void
}
export interface ShellSpec {
        ai: any
        shell: Shell
        brand: { icon: string; color: string; label: string }
        kinds: Record<string, Kind>
        links: NavLink[]
        service: string
        file: string
        fallback: () => string
        bandCards: Item[]
        bandModes?: string[]
        bandLabel: string
        titles: Record<string, string>
        helpLines: string[]
        user: ReactNode
        popup: () => ReactNode
        leaf: () => ReactNode
        editor: () => ReactNode
        title: () => ReactNode
        cover?: () => ReactNode
        expand?: () => Expand
        history?: boolean
        extra?: () => ReactNode
}
