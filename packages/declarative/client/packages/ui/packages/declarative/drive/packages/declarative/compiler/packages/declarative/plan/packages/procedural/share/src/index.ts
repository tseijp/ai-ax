import { call, state } from '@ai-ax/client-ui-share'
import { KEY, localOf } from '@ai-ax/client-ui-drive-share'
import type { Code } from '@ai-ax/share'
import type { Local, Route } from '@ai-ax/client-ui-drive-share'

export type Snap = Record<string, any>

export const toggled = (list: string[] = [], id: string) => (list.includes(id) ? list.filter((found) => found !== id) : [...list, id])

export const put = (snap: Snap, next: Partial<Local>): Code => state({ [KEY]: { ...localOf(snap), ...next } }, true)

export const named = (name: string | undefined, input: any, reply: [string, string] | null = null): Code[] => (name ? [call(name, input, reply)] : [])

export const closed = (snap: Snap): Code[] => [...(snap.menu ? [state({ menu: '' })] : []), state({ point: null }, true), ...(localOf(snap).isDrawer ? [put(snap, { isDrawer: false })] : [])]

export const goto = (snap: Snap, { mode = '', folder = '', file = '' }: Partial<Route>, reply: [string, string] | null = null): Code[] => {
        const { calls } = localOf(snap)
        if (calls.file && file !== (snap.file ?? '')) return [call(calls.file, { path: file, mode, folder }, reply)]
        if (calls.file && file !== '') return []
        if (folder !== '') return named(calls.folder, { path: folder }, reply)
        return named(calls.mode, { mode }, reply)
}
