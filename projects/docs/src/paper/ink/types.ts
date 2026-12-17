export interface Gear {
        state: any
        cells: any
        pitch: any
        micron: any
        tile: any
        origin: any
        slip: any
        rows: any
        rate: any
        keep: any
        live: any
        lines: any
        doses: any
}

export interface Flow {
        gear: Gear
        frame: () => number
        lay: (ax: number, ay: number, bx: number, by: number, dose: number) => void
        step: (dt: number) => boolean
        shift: (dy: number) => void
        reset: () => void
        clean: () => void
}

export interface Pen {
        rest: (dt: number) => void
        clean: () => void
}
