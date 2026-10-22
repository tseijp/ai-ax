import type { ColKind } from '../excel/types'
export interface FieldEntry {
        id: string
        kind: 'field'
        field: ColKind
        title: string
        options?: string[]
        unit?: string
        required?: boolean
        hint?: string
        rows?: number
        pos: number
        span?: number
        start?: number
        [key: string]: any
}
export interface RowEntry {
        id: string
        at: number
        pinned?: boolean
        trashed?: boolean
        values: Record<string, string>
}
export interface FormState {
        row: string
        compose: string
}
export interface FormActions {
        add_field(input: { field: string; title?: string; options?: string[]; id?: string }): Promise<any>
        add_row(input?: { values?: Record<string, string>; page?: string }): Promise<RowEntry>
        set_value(input: { row: string; field: string; value: string; page?: string }): Promise<string>
        remove_row(input: { row: string; page?: string }): Promise<string>
        pin_row(input: { row: string; page?: string }): Promise<string>
        copy_row(input: { row: string; page?: string }): Promise<string>
        restore_row(input: { row: string; page?: string }): Promise<string>
        open_row(input: { row: string; page?: string }): Promise<string>
        close_row(input?: object): Promise<string>
        remove_field(input: { field: string; page?: string }): Promise<string>
}
