import wasm from '#client-r2-share.wasm'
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
        anchor: string
        sending: [done: number, total: number, isDown?: boolean] | null
        lost: string
        gone: string
        held: [id: string, site: string | null] | []
        last: Route
}

export interface Event {
        type: string
        [key: string]: any
}

export const AREA = 'drive'

export const COMPILER = createCompiler(wasm)

const _PAGES: string[] = COMPILER.seen('pages', null)

export const localOf = (snap: Record<string, any>): Local => snap[AREA] ?? COMPILER.fresh

export const isDrive = (mode: string) => !_PAGES.includes(mode)

export const encodePath = (path: string) => path.split('/').filter(Boolean).map(encodeURIComponent).join('/')

export const storageUrl = (path: string) => `/api/storage/${encodePath(path)}`

export const initUrl = (name: string) => `/api/init/${encodePath(name)}`
