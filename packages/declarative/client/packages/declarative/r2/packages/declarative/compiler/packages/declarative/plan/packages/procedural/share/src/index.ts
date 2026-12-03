import { call, state } from '@ai-ax/client-share'
import { AREA, KEY, localOf } from '@ai-ax/client-r2-share'
import type { Code } from '@ai-ax/share'
import type { Local, Route } from '@ai-ax/client-r2-share'

export type Snap = Record<string, any>

export const toggled = (list: string[] = [], id: string) => (list.includes(id) ? list.filter((found) => found !== id) : [...list, id])

export const put = (snap: Snap, next: Partial<Local>): Code => state({ [KEY]: { ...localOf(snap), ...next } }, true)

// @MEMO reply を省いた call も failed へ返すこと。null のままだと call が reject しても誰も受け取らず、画面に何も出ない (#53)
export const FAILED: [string, string] = [AREA, 'failed']

export const named = (name: string | undefined, input: any, reply: [string, string] | null = null): Code[] => (name ? [call(name, input, reply ?? FAILED)] : [])

export const closed = (snap: Snap): Code[] => [...(snap.menu ? [state({ menu: '' })] : []), state({ point: null }, true), ...(localOf(snap).isDrawer ? [put(snap, { isDrawer: false })] : [])]

export const goto = (snap: Snap, { mode = '', folder = '', file = '' }: Partial<Route>, reply: [string, string] | null = null): Code[] => {
        const { calls } = localOf(snap)
        if (calls.file && file !== (snap.file ?? '')) return [call(calls.file, { path: file, mode, folder }, reply ?? FAILED)]
        if (calls.file && file !== '') return []
        if (folder !== '') return named(calls.folder, { path: folder }, reply)
        return named(calls.mode, { mode }, reply)
}
