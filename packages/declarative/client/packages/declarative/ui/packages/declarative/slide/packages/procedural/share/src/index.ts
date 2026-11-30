export const AREA = 'slide'

export const KEY = 'slide'

export interface Event {
        type: string
        [key: string]: any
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

export interface Metrics extends Seg {
        colw: number
        gap: number
        tracks: number
}

export interface Kid {
        id: string
        rect: Box
        isHolder: boolean
        inner: Nest | null
}

export interface Nest {
        key: string
        rect: Box
        kids: Kid[]
}

export interface Scene {
        x: number
        y: number
        box: Box
        own: string
        isGroup: boolean
        sec: { id: string; rect: Box; next: string } | null
        root: (Nest & { metrics: Metrics }) | null
        inner: Nest | null
}

export interface Range {
        id: string
        start: number
        end: number
        rect: Box
}

export interface Reach {
        metrics: Metrics
        start: number
        end: number
        rect: Box
        group: Range | null
        items: { id: string; span: number }[]
        ranges: Range[]
}

export interface Hint {
        start: number
        span: number
        isPush?: boolean
        top?: number
        height?: number
}

export type Spot = { kind: 'place'; container: string; start: number; span: number; others: { id: string; start: number; span: number }[] } | { kind: 'into'; container: string; before: string } | { kind: 'wrap'; target: string; side: 'top' | 'bottom' } | { kind: 'section'; before: string }

export interface Probe {
        spot: Spot | null
        marks: [key: string, side: string][]
        grid?: Metrics
        hints?: Hint[]
        line?: Seg
        snap?: number
}

export interface Sized {
        start?: number
        span?: number
        height?: number
        group?: { id: string; start: number; span: number }
        others?: { id: string; start: number; span: number }[]
        items?: { id: string; span: number }[]
}

export interface Local {
        calls: Record<string, string>
        spot: Spot | null
        sized: Sized | null
        ghost: { id: string; height: number } | null
}

export const EMPTY: Local = { calls: {}, spot: null, sized: null, ghost: null }

export const localOf = (snap: Record<string, any>): Local => ({ ...EMPTY, ...snap[KEY] })

const _unit = (m: Metrics) => m.colw + m.gap

const _clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

export const xOf = (m: Metrics, line: number) => m.left + line * _unit(m)

export const wOf = (m: Metrics, span: number) => span * m.colw + (span - 1) * m.gap

export const lineAt = (m: Metrics, x: number) => _clamp(Math.round((x - m.left) / _unit(m)), 0, m.tracks)

export const endAt = (m: Metrics, x: number) => _clamp(Math.round((x - m.left + m.gap) / _unit(m)), 0, m.tracks)

export const colAt = (m: Metrics, x: number) => _clamp(Math.floor((x - m.left + m.gap / 2) / _unit(m)), 0, m.tracks - 1)

export const startOfRect = (m: Metrics, left: number) => _clamp(Math.round((left - m.left) / _unit(m)), 0, m.tracks - 1)

export const spanOfWidth = (m: Metrics, width: number) => _clamp(Math.round((width + m.gap) / _unit(m)), 1, m.tracks)

export const edgeLine = (rect: Box, side: string): Seg => ({ left: rect.left + 4, top: (side === 'top' ? rect.top : rect.bottom) - 3, width: rect.width - 8, height: 6 })
