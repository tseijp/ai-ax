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
export interface Bar {
        id: string
        row: number
        from: number
        to: number
        label: string
        color?: string
}
export interface Free {
        head: (square: number) => string
        get: (square: number, row: number) => string
        set: (square: number, row: number, value: string) => void
}
export interface Sheet {
        cols: () => ColDef[]
        rows: () => number
        get: (col: number, row: number) => string
        set: (col: number, row: number, value: string) => void
        setCol?: (id: string, patch: Partial<ColDef>) => void
        addRow?: () => void
        removeRow?: (row: number) => void
        addCol?: (after: number) => void
        removeCol?: (col: number) => void
        free?: Free
        bars?: () => Bar[]
        setBar?: (bar: Bar) => void
        view?: (col: number, row: number) => any
}
export interface Query {
        filterCol: string
        filterVal: string
        shown: string[]
        sortCol: string
        sortDir: 'asc' | 'desc'
        group: string
}
export interface Rowed<T> {
        row: T
        values: Record<string, string>
}
export interface QueryState extends Query {
        groupVal: string
        queryPage: string
}
export interface QueryActions {
        set_filter(input: { col: string; value: string }): Promise<string>
        set_shown(input: { cols: string[] }): Promise<string>
        set_sort(input: { col: string; dir?: 'asc' | 'desc' }): Promise<string>
        set_group(input: { col: string; value?: string }): Promise<string>
}
export interface QueryProps {
        cols: ColDef[]
        values: (col: string) => string[]
        flip: (id: string) => (e: any) => void
        menu: string
        close: () => void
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
export interface ExcelState extends QueryState {
        sel: Sel
        editing: Editing | null
}
export interface ExcelActions extends QueryActions {
        set_cell(input: { col: string; row: number; value: string }): Promise<string>
        set_cells(input: { col: string; row: number; values: string[][] }): Promise<string>
        clear_cells(input?: object): Promise<string>
        set_selection(input: { col: string; row: number; endCol?: string; endRow?: number }): Promise<string>
        edit_cell(input?: { col?: string; row?: number; value?: string }): Promise<string>
        set_col(input: { col: string; kind?: string; options?: string[]; name?: string; width?: number }): Promise<string>
        add_table_row(input?: { row?: number }): Promise<string>
        remove_table_row(input: { row: number }): Promise<string>
        insert_col(input: { col: string }): Promise<string>
        remove_col(input: { col: string }): Promise<string>
        set_bar(input: { row: number; from: string; to: string }): Promise<string>
        import_csv(input?: object): Promise<string>
        export_csv(input?: object): Promise<string>
}
