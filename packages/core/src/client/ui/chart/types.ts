export type ChartKind = 'bar' | 'column' | 'line' | 'pie' | 'scatter' | 'area'
export interface ChartSpec {
        kind: ChartKind
        x: string
        ys: string[]
        title?: string
        xLabel?: string
        yLabel?: string
        unit?: string
        legend?: 'right' | 'bottom' | 'none'
        max?: number
        stacked?: boolean
}
export interface Series {
        name: string
        values: number[]
}
export interface ChartData {
        labels: string[]
        series: Series[]
}
export interface TableSpec {
        head: string[]
        rows: string[][]
        aligns?: ('left' | 'right' | 'center')[]
        bold?: number[]
        note?: string
        total?: boolean
}
export interface Paper {
        width: number
        height: number
        pad: number
}
export interface Theme {
        ink: string
        body: string
        mute: string
        line: string
        grid: string
        card: string
        band: string
        soft: string
        paper: string
        font: string
}
