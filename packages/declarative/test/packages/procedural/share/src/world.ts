export interface Kind {
        vm: string
        store: string
        mirror: string
        load: any
        flush: any
        count: [min: number, max: number]
        to: string
        boot: number
        save: number
        feed: number
        twin: boolean
        pure: boolean
        volatile: boolean
        skip: string[]
}

export interface Cost {
        get: number
        head: number
        put: number
        list: number
        delete: number
        unit: number
        second: number
}

export interface Policy {
        idle: number
        max: number
        evict: number
        lag: number
}

export interface World {
        kinds: Record<string, Kind>
        cost: Cost
        policy: Policy
        cap: number
        bulk: number[]
        fill: number[]
        known: Record<string, string>
        rivals: boolean
}

export interface Region {
        seed: number
        turns: number
        use: string
        event: string
        text: string
        bulk: number
        nodes: Record<string, string[]>
}
