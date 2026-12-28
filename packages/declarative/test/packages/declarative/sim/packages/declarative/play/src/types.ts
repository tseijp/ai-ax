export type Json = number | string | boolean | null | Json[] | { [k: string]: Json }

export interface Form {
        name: string
        fields: Record<string, string>
        isBare: boolean
}

export interface Table {
        looks: [row: number, col: string, name: string, value: string][]
        cols: string[]
        rows: Json[][]
}

export interface Facts {
        base: Record<string, any>
        tree: Record<string, any>
        near: Record<string, any>[]
        mended: Record<string, any>
        tables: Record<string, Table>
        files: string[]
        loose: string[]
        strays: string[]
        shown: string[]
        open: string[]
        busy: number
        own: string | null
        texts: Record<string, [text: string, mime: string, etag: string, isSheet: boolean]>
}

export interface Outcome {
        ok: any
        error: string
}

export interface Region {
        seed: number
        turns: number
        use: string
        event: string
        text: string
}

export interface Move {
        kind: string
        node: number
        form: string
        input: Json
}

export interface Write extends Move {
        spot: Record<string, any>
        word: string
        alone: string
        isWhole: boolean
}

export type Verdict = [axis: string, isKept: boolean, seen: Json]
