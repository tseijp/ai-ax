import type * as Y from 'yjs'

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
        site?: string
        range?: { offset?: number; length?: number; suffix?: number }
}

export interface Files {
        list(prefix: string): Promise<Obj[]>
        head(path: string): Promise<Obj | null>
        holds(site: string): Promise<boolean>
        seal(site: string): Promise<boolean>
        get(path: string, headers?: Headers): Promise<Body | null>
        put(path: string, body: any, meta: Meta): Promise<Obj>
        copy(from: string, to: string): Promise<Obj | null>
        move(from: string, to: string): Promise<number>
        drop(path: string): Promise<number>
        shut(path: string): Promise<number>
        erase(path: string): Promise<number>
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

export interface Input {
        store: Files
        doc: Y.Doc
        quota: number
}
