export interface Yard {
        mean: number[]
        error: number[]
}

export interface Verdict {
        score: number
        groups: Record<string, number>
        traits: Record<string, number[]>
}
