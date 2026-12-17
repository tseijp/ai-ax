import type { Ink, PaperOptions, Print, Shared, Sheet } from '../types'
import type { Fold } from '../sheet/types'

export interface StageOptions extends PaperOptions {
        forceWebGL?: boolean
        onLost?: (why: string) => void
}

export interface Parts {
        createSheet: (shared: Shared, seed: number) => Fold
        createInk: (shared: Shared, sheet: Sheet) => Ink
        createPrint: (shared: Shared, sheet: Sheet, root: HTMLElement) => Print
}

export interface Blend {
        render: () => void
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
