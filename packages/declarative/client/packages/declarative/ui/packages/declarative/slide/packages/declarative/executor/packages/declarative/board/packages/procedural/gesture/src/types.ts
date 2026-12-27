export interface Given {
        asset: string
        lost: string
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
        home: Seg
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
