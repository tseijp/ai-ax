import * as drive from '../utils/model'
import { r2 } from './r2'
import type { Entry } from '../types'
export interface Dropped {
        path: string
        file: File | null
}
const { freeName, isEditor, kindOf, pathname } = drive.path
export const saveFile = async (ai: any, blank: string, kind: string, name: string, parent: string, body: any, site?: string): Promise<Entry> => {
        const title = freeName(name.replace(/^\.+/, '') || blank, ai.scan('files/'), parent)
        const id = pathname(title, parent)
        const draft = { path: kind.startsWith('folder') ? `${id}/` : id, size: body?.size ?? 0, date: new Date().toISOString(), kind }
        drive.mirror(ai, draft)
        return drive.mirror(ai, await r2.put(draft.path, body, { kind, site, type: body?.type }))
}
export const makeFile = (ai: any, blank: string, kind: string, name: string, parent: string): Promise<Entry> => saveFile(ai, blank, kind, name, parent, '', isEditor(kind) ? crypto.randomUUID() : undefined)
export const mkdirp = async (ai: any, blank: string, path: string, base = ''): Promise<string> => {
        let dir = base
        for (const name of path.split('/').filter(Boolean)) {
                const found = ai[`files/${pathname(name, dir)}`] as Entry | undefined
                dir = found?.kind.startsWith('folder') ? found.id : (await saveFile(ai, blank, 'folder', name, dir, '')).id
        }
        return dir
}
export const storeFiles = async (ai: any, blank: string, items: Dropped[], base: string) => {
        for (const { path, file } of items) {
                const segs = path.split('/').filter(Boolean)
                const name = segs.pop()!
                const parent = await mkdirp(ai, blank, segs.join('/'), base)
                if (!file) await mkdirp(ai, blank, name, parent)
                if (file) await saveFile(ai, blank, kindOf(name), name, parent, file)
        }
}
export const relocate = (ai: any, id: string, to: string, patch: Partial<Entry> = {}) => {
        ;(ai.scan('files/') as Entry[]).forEach((x) => {
                if (!x.id.startsWith(`${id}/`)) return
                delete ai[`files/${x.id}`]
                const kid = { ...x, ...patch, id: to + x.id.slice(id.length), parent: to + x.parent.slice(id.length) }
                ai[`files/${kid.id}`] = kid
        })
}
