export interface Layer {
        index: number
        m: number
        n: number
        norm: number
        pitch: number
        cells: number
        count: number
        reach: number
        turns: number
        skew: number
        salt: number
        blend: number[]
        fill: number
        thin: number
        wide: number
}

export interface Site {
        x: any
        y: any
        fx: any
        fy: any
        lod: any
}

export interface Bend {
        shift: any
        along: any
        across: any
}

export interface Strand {
        cover: any
        soft: any
        gap: any
        off: any
        run: any
        half: any
        thick: any
        time: any
        seed: any
        lean: any
}

export interface Sheet {
        cover: any
        top: any
        gap: any
        edge: any
}
