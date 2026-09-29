export interface Obj {
        path: string
        size: number
        date: string
        kind?: string
        etag?: string
}
export interface Entry {
        id: string
        name: string
        kind: string
        owner: string
        date: string
        iso: string
        size: string
        bytes: number
        parent: string
        pinned?: boolean
        trashed?: boolean
}
export interface DriveConfig {
        base: string
        trash: string
        editors: string[]
        self: string
}
