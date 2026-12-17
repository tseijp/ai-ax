export interface Look {
        base: number
        tilt: number
        edge: number
        pit: number
        sky: number
        bias: number
        gain: number
        noise: number
}

export interface Shot {
        name: string
        field: number
        look: Look
}

export interface Job {
        x: number
        y: number
        field: number
        size: number
        look: Look
        mode?: number
        isWebGL?: boolean
}

export interface Lab {
        faults: string[]
        shoot: (job: Job) => Promise<Buffer>
        cost: (lod: number) => Promise<number>
        close: () => Promise<void>
}
