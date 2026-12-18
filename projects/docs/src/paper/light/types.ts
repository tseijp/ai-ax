import type { Ground } from '../types'

export interface Cell {
        grain: any
        relief: any
}

export interface Read {
        (at: any): Cell
}

export interface Fine {
        map: any
        ground: Ground
        update: () => void
        warm: () => Promise<void>
        clean: () => void
}
