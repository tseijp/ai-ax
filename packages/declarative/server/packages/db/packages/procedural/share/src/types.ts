import type * as Y from 'yjs'

export interface Part {
        bytes: Uint8Array
        tag: string
}

export interface Store {
        get(key: number, offset?: number, length?: number): Promise<Part | null>
        put(key: number, bytes: Uint8Array, tag: string): Promise<string | null>
        delete(keys: number[]): Promise<unknown>
}

export interface Input {
        wasm: WebAssembly.Module
        store: Store
        doc: Y.Doc
        mirror?: Store
}

export interface Op {
        type: string
        [key: string]: any
}

export interface Stat {
        pages: number
        base: number
        dirty: number
        patch: number
        next: number
        gen: number
        head: number
}

export type Sheet = [pgno: number, bytes: Uint8Array]

export interface Pulled {
        first: Uint8Array | null
        kept: number
        commit: number
        patch: Sheet[]
}
