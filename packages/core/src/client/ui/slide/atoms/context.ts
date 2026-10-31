import { createContext, useContext } from 'react'
import type { ComponentType } from 'react'
import type { ElementEntry, SectionEntry } from '../types'
import type { Model } from '../utils/layout/model'
export interface ItemView {
        s: SectionEntry
        el: ElementEntry
        itemKey: string
        pid: string
        row: string
        live: boolean
        selected: boolean
        pick: (e: any) => void
        height?: number
}
export interface RowRef {
        id: string
        name: string
}
export interface SlideInput {
        render?: Record<string, ComponentType<ItemView>>
        bar?: Record<string, ComponentType<{ v: any; itemKey: string }>>
        onClose?: () => void
        pageLinks?: () => { id: string; name: string }[]
        pickImage?: () => Promise<string>
        pickImages?: (multiple?: boolean) => Promise<string[]>
        rows?: (pid: string) => RowRef[]
        onRow?: (pid: string, rid: string) => void
}
export interface Scope {
        ai: any
        m: Model
        input: SlideInput
        usePid: () => string
        useRow: () => string
}
/**
 * @TODO REMOVE GLOBAL VARIABLES A.K.A. CONTEXT
 */
export const PageContext = createContext('')
export const RowContext = createContext('')
export const pidHook = (ai: any) => () => useContext(PageContext) || (ai.page as string)
export const rowHook = () => () => useContext(RowContext)
