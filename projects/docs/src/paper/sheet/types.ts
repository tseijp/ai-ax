import type { Sheet } from '../types'

export interface Pass {
        color: any
        output: any
}

export interface Fold extends Sheet {
        ready: Promise<void>
        clean: () => void
}
