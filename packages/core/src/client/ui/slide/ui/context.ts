import { createContext, useContext } from 'react'
import type { ComponentType } from 'react'
import { ctx } from '../utils/context'
import type { ElementEntry, SectionEntry } from '../types'
export interface ItemView {
        s: SectionEntry
        el: ElementEntry
        itemKey: string
        pid: string
        live: boolean
        selected: boolean
        pick: (e: any) => void
        height?: number
}
export interface SlideInput {
        render?: Record<string, ComponentType<ItemView>>
        bar?: Record<string, ComponentType<{ v: any; itemKey: string }>>
        onClose?: () => void
        pageLinks?: () => { id: string; name: string }[]
        pickImage?: () => Promise<string>
        pickImages?: (multiple?: boolean) => Promise<string[]>
}
export const PageContext = createContext('')
export const usePid = () => useContext(PageContext) || (ctx.ai.page as string)
