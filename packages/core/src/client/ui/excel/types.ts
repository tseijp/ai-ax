export type ColKind = 'text' | 'number' | 'select' | 'multi' | 'radio' | 'date' | 'datetime' | 'time' | 'check' | 'link' | 'percent' | 'yen' | 'lookup' | 'created' | 'updated' | 'label' | 'space' | 'hr' | 'table'
export interface ColDef {
        id: string
        name: string
        kind: ColKind
        options?: string[]
        width?: number
        unit?: string
        locked?: boolean
}
export interface Sel {
        col: number
        row: number
        endCol: number
        endRow: number
}
export interface Editing {
        col: number
        row: number
        value: string
}
export interface Bar {
        id: string
        row: number
        from: number
        to: number
        label: string
        color?: string
}
export interface Query {
        filterCol: string
        filterVal: string
        shown: string[]
        sortCol: string
        sortDir: 'asc' | 'desc'
        group: string
}
export interface ExcelState {
        sel: Sel
        editing: Editing | null
        filterCol: string
        filterVal: string
        shown: string[]
        sortCol: string
        sortDir: 'asc' | 'desc'
        group: string
}
export interface Sheet {
        cols: () => ColDef[]
        rows: () => number
        get: (col: number, row: number) => string
        set: (col: number, row: number, value: string) => void
        head?: () => number
        bars?: () => Bar[]
        setBar?: (bar: Bar) => void
        addRow?: () => void
        removeRow?: (row: number) => void
        setCol?: (id: string, patch: Partial<ColDef>) => void
        addCol?: (after: number) => void
        removeCol?: (col: number) => void
        free?: boolean
}
export interface ExcelActions {
        set_cell(input: { col: string; row: number; value: string }): Promise<string>
        set_cells(input: { col: string; row: number; values: string[][] }): Promise<string>
        clear_cells(input?: object): Promise<string>
        set_selection(input: { col: string; row: number; endCol?: string; endRow?: number }): Promise<string>
        edit_cell(input?: { col?: string; row?: number; value?: string }): Promise<string>
        set_col(input: { col: string; kind?: string; options?: string[]; name?: string; width?: number }): Promise<string>
        insert_row(input?: { row?: number }): Promise<string>
        remove_row(input: { row: number }): Promise<string>
        insert_col(input: { col: string }): Promise<string>
        remove_col(input: { col: string }): Promise<string>
        set_filter(input: { col: string; value: string }): Promise<string>
        set_shown(input: { cols: string[] }): Promise<string>
        set_sort(input: { col: string; dir?: 'asc' | 'desc' }): Promise<string>
        set_group(input: { col: string }): Promise<string>
        set_bar(input: { row: number; from: string; to: string }): Promise<string>
        import_csv(input?: object): Promise<string>
        export_csv(input?: object): Promise<string>
}
