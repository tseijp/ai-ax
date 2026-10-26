export interface Metrics {
        left: number
        top: number
        width: number
        height: number
        colw: number
        gap: number
        tracks: number
}
export interface Hint {
        start: number
        span: number
        push?: boolean
        top?: number
        height?: number
}
export interface Seg {
        left: number
        top: number
        width: number
        height: number
}
export interface Box extends Seg {
        right: number
        bottom: number
}
export interface Adjust {
        id: string
        start: number
        span?: number
}
export type ItemSpot = { kind: 'place'; container: string; start: number; span?: number; others?: Adjust[] } | { kind: 'into'; container: string; before?: string } | { kind: 'wrap'; target: string; side: 'top' | 'bottom' } | { kind: 'section'; before?: string }
export type Mark = [HTMLElement, string]
export interface Probe {
        spot: ItemSpot | null
        marks: Mark[]
        grid?: Metrics
        hints?: Hint[]
        line?: Seg
}
