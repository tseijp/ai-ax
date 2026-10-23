import type { ReactNode } from 'react'
import type { ColDef, ColKind } from '../excel/types'
import type { Point } from '../utils/atoms/types'
export interface FieldEntry {
        id: string
        key?: string
        kind: 'field'
        field: ColKind
        title: string
        options?: string[]
        unit?: string
        required?: boolean
        hint?: string
        rows?: number
        width?: number
        [key: string]: any
}
export interface RowEntry {
        id: string
        at: number
        pinned?: boolean
        trashed?: boolean
        values: Record<string, string>
        page?: string
}
export interface FormState {
        row: string
        fieldMenu: string
}
export interface FormInput {
        fields: (ai: any, pid: string) => FieldEntry[]
        add: (ai: any, item: any, sid?: string) => any
        remove: (ai: any, key: string) => any
        patch: (ai: any, key: string, patch: any) => any
        copy: (ai: any, key: string) => any
}
export interface FormUi {
        render: (pid: string) => ReactNode
        flip: (id: string) => (e: any) => void
        open: (id: string) => boolean
        point?: () => Point | null
}
export interface FieldProps {
        el: any
        pid: string
        live: boolean
        pick: (e: any) => void
}
export interface FormActions {
        add_field(input: { field: string; title?: string; options?: string[]; id?: string }): Promise<any>
        remove_field(input: { field: string; page?: string }): Promise<string>
        open_field_menu(input: { id: string }): Promise<string>
        add_row(input?: { values?: Record<string, string>; page?: string }): Promise<RowEntry>
        set_value(input: { row: string; field: string; value: string; page?: string }): Promise<string>
        remove_row(input: { row: string; page?: string }): Promise<string>
        pin_row(input: { row: string; page?: string }): Promise<string>
        copy_row(input: { row: string; page?: string }): Promise<string>
        restore_row(input: { row: string; page?: string }): Promise<string>
        open_row(input: { row: string; page?: string }): Promise<string>
        close_row(input?: object): Promise<string>
}
export type { ColDef, ColKind }
