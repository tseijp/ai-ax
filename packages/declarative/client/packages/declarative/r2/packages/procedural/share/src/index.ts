import wasm from '#client-r2'
import { createCompiler } from '@ai-ax/client-share'

export interface Entry {
        id: string
        name: string
        kind: string
        parent: string
        site?: string
        trashed?: any
        [key: string]: any
}

export interface Node extends Entry {
        depth?: number
        [key: string]: any
}

export interface Route {
        mode: string
        folder: string
        file: string
}

export interface Local {
        calls: Record<string, string>
        self: string
        limit: number
        refuse: string
        isDrawer: boolean
        isReady: boolean
        isWaiting: boolean
        checked: string[]
        last: Route
}

export interface Event {
        type: string
        [key: string]: any
}

export const AREA = 'drive'

export const FILES = 'files/'

export const COMPILER = createCompiler(wasm)

export const PAGES: string[] = COMPILER.seen('pages', null)

export const localOf = (snap: Record<string, any>): Local => snap[AREA] ?? COMPILER.fresh

export const isDrive = (mode: string) => !PAGES.includes(mode)

export const isFolder = (entry: Entry) => entry.kind === 'folder'

export const entriesOf = (snap: Record<string, any>): Entry[] => Object.keys(snap).filter((key) => key.startsWith(FILES)).map((key) => snap[key])

export const routeOf = ({ mode, folder, file }: Record<string, any>): Route => ({ mode: mode ?? '', folder: folder ?? '', file: file ?? '' })

export const encodePath = (path: string) => path.split('/').filter(Boolean).map(encodeURIComponent).join('/')

export const storageUrl = (path: string) => `/api/storage/${encodePath(path)}`
