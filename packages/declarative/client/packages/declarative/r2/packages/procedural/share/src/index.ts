import { STORAGE_PATH } from '@ai-ax/share'

export const AREA = 'drive'

export const KEY = 'drive'

export const FILES = 'files/'

export const PAGES = ['recent', 'trash', 'storage', 'settings', 'help', 'shortcuts']

export const LIMIT = 104857600

export interface Event {
        type: string
        [key: string]: any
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

export interface Node extends Entry {
        depth: number
        isFolder: boolean
        isOpen: boolean
        isActive: boolean
        isPinned: boolean
        isChecked: boolean
        size: string
        date: string
        type: string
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

export const EMPTY: Local = { calls: {}, self: '', limit: LIMIT, refuse: '', isDrawer: false, isReady: false, isWaiting: false, checked: [], last: { mode: '', folder: '', file: '' } }

export const localOf = (snap: Record<string, any>): Local => ({ ...EMPTY, ...snap[KEY] })

export const routeOf = (snap: Record<string, any>): Route => ({ mode: snap.mode ?? '', folder: snap.folder ?? '', file: snap.file ?? '' })

export const isDrive = (mode: string) => !PAGES.includes(mode)

export const isFolder = (entry: { kind: string }) => entry.kind === 'folder'

export const entriesOf = (snap: Record<string, any>): Entry[] =>
        Object.keys(snap)
                .filter((key) => key.startsWith(FILES))
                .map((key) => snap[key])
                .filter((entry) => entry && typeof entry.id === 'string')

export const encodePath = (path: string) => path.split('/').filter(Boolean).map(encodeURIComponent).join('/')

export const storageUrl = (path: string) => `${STORAGE_PATH}/${encodePath(path)}`
