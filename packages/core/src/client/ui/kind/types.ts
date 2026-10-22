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
}
