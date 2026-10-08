import { editorUrl, url } from '../utils/url'
import { config } from '../config'
import { BLANK } from '../const'
import { gotoFile } from '../boot'
import { isEditor, pathname } from '../utils/path'
import { rows } from '../utils/mirror'
import { makeFile, storeFiles } from './files'
import { delay, pick, save } from '../utils/pick'
import type { Entry } from '../types'
export interface Uploaded {
        folder: string
        count: number
}
export interface NewFile {
        name?: string
        parent?: string
        then?: string
        input?: object
}
const target = (ai: any, parent?: string) => parent ?? (ai.mode === '' ? ai.folder : '')
export const openEntry = ({ id }: { id: string }, ai: any): string => {
        const e = ai[`files/${id}`] as Entry | undefined
        if (!e) return `not found: ${id}`
        if (e.kind.startsWith('folder')) return `folder cannot be opened: ${id}`
        window.open(isEditor(e.kind) ? editorUrl(ai.config.name, e.kind, id) : url(id), '_blank')
        return `opened ${e.name} in new tab`
}
export const createFile = ({ kind, name, parent }: { kind: string; name?: string; parent?: string }, ai: any): Promise<Entry> => makeFile(ai, kind, name ?? BLANK, target(ai, parent))
export const newFile = async ({ name, parent, then, input }: NewFile, ai: any): Promise<string> => {
        const e = await makeFile(ai, ai.config.name, name ?? config.blank, target(ai, parent))
        await gotoFile(ai, e.id, then, input)
        return `created ${e.id}`
}
export const uploadFile = async ({ parent = '' }: { parent?: string }, ai: any): Promise<string> => {
        const files = await pick(false)
        if (files.length === 0) return 'upload canceled'
        await storeFiles(
                ai,
                files.map((f) => ({ path: f.name, file: f })),
                parent,
        )
        return `uploaded ${files.map((f) => f.name).join(', ')} into ${parent === '' ? 'root' : parent}`
}
export const uploadFolder = async ({ parent = '' }: { parent?: string }, ai: any): Promise<Uploaded | string> => {
        const files = await pick(true)
        if (files.length === 0) return 'upload canceled'
        const items = files.map((f: any) => ({ path: f.webkitRelativePath || f.name, file: f as File }))
        await storeFiles(ai, items, parent)
        const top = items[0].path.split('/')
        const folder = top.length > 1 ? pathname(top[0], parent) : parent
        return { folder, count: files.length }
}
export const downloadFile = async ({ id }: { id: string }, ai: any): Promise<string> => {
        const e = ai[`files/${id}`] as Entry | undefined
        if (id !== '' && !e) return `not found: ${id}`
        if (e && !e.kind.startsWith('folder')) {
                save(e.id, e.name)
                return `downloaded ${e.name}`
        }
        const kids = rows(ai).filter((x) => (id === '' || x.id.startsWith(`${id}/`)) && !x.kind.startsWith('folder') && !x.trashed)
        for (const x of kids) {
                save(x.id, x.name)
                await delay(300)
        }
        return `downloaded ${kids.length} files`
}
