import type * as Y from 'yjs'

export { memFiles, r2Files } from './adapter.ts'

export interface Obj {
        path: string
        size: number
        date: string
        kind?: string
        site?: string
        etag?: string
}

export interface Meta {
        kind?: string
        site?: string
        type?: string
}

export interface Body {
        body: any
        type: string
        size: number
        etag: string
}

export interface Files {
        list(prefix: string): Promise<Obj[]>
        head(path: string): Promise<Obj | null>
        get(path: string): Promise<Body | null>
        put(path: string, body: any, meta: Meta): Promise<Obj>
        move(from: string, to: string): Promise<number>
        drop(path: string): Promise<number>
}

export interface Entry {
        id: string
        name: string
        parent: string
        kind: string
        bytes: number
        iso: string
        site?: string
        trashed?: boolean
}

export interface Op {
        type: string
        [key: string]: any
}

export interface Input {
        store: Files
        doc: Y.Doc
        quota: number
}
