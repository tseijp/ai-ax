import { HIDDEN, TRASH } from '@ai-ax/share'
import type * as Y from 'yjs'

export { memFiles, r2Files } from './adapter.ts'

export const OPS = ['list', 'head', 'move', 'drop', 'put', 'set', 'del', 'mirror', 'usage', 'say', 'fail']

export const OP: Record<string, number> = Object.fromEntries(OPS.map((name, at) => [name, at]))

export const FILES = 'files/'

export const DEPTH = 20

export const MAX_PATH = 512

export const CHECKED = 1

export const MINTED = 2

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

export interface Stat {
        entries: Entry[]
        pins: string[]
        undo: Op[]
        redo: Op[]
}

export interface Input {
        store: Files
        doc: Y.Doc
        quota: number
}

export const pathname = (name: string, parent: string) => (parent === '' ? name : `${parent}/${name}`)

export const parentOf = (id: string) => id.split('/').slice(0, -1).join('/')

export const basename = (id: string) => id.split('/').pop() ?? ''

export const relOf = (id: string) => (id.startsWith(`${TRASH}/`) ? id.slice(TRASH.length + 1) : id)

export const ancestors = (id: string) =>
        id
                .split('/')
                .slice(0, -1)
                .map((_, at, segs) => segs.slice(0, at + 1).join('/'))
                .filter((dir) => dir !== TRASH)

export const normalize = (path: any): string => {
        const segs = typeof path === 'string' && path.length <= MAX_PATH ? path.split('/').filter((seg) => seg !== '' && seg !== '.') : []
        const isBad = (seg: string, at: number) => seg === '..' || (at === 0 && seg === HIDDEN) || /\p{Cc}/u.test(seg)
        return segs.some(isBad) ? '' : segs.join('/')
}
