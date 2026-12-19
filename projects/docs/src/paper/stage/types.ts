import type { Ink, Paper, PaperOptions, Print, Shared, Sheet } from '../types'
import type { Fold } from '../sheet/types'

export interface StageOptions extends PaperOptions {
        forceWebGL?: boolean
        onLost?: (why: string) => void
}

export interface Stage extends Paper {
        zoom: (scale: number, x: number, y: number) => number
        pan: (dx: number, dy: number) => void
        spot: (x: number, y: number) => number[]
}

export interface Parts {
        createSheet: (shared: Shared, seed: number) => Fold
        createInk: (shared: Shared, sheet: Sheet) => Ink
        createPrint: (shared: Shared, sheet: Sheet, root: HTMLElement) => Print
}

export interface Blend {
        render: (isClose: boolean) => void
        warm: () => Promise<unknown>
        prime: () => Promise<void>
        prove: () => Promise<boolean>
        clean: () => void
}

export interface Live {
        sheet: Fold
        ink: Ink
        print: Print
        blend: Blend
}

export interface Wait {
        el: Element
        progress: number
        isDropped: boolean
        job: { set: (progress: number) => void; drop: () => void } | null
}
