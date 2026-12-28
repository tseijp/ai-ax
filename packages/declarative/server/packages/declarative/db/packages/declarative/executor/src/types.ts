import type * as Y from 'yjs'

export interface Part {
        bytes: Uint8Array
        tag: string
}

export interface Store {
        get(key: number, offset?: number, length?: number): Promise<Part | null>
        put(key: number, bytes: Uint8Array, tag: string): Promise<string | null>
}

export interface Input {
        wasm: WebAssembly.Module
        store: Store
        doc: Y.Doc
}
