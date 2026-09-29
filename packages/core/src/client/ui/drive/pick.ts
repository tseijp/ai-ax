import { storeFiles } from './acts'
import { url } from './client'
import { pathname } from './path'
import type { Entry } from './types'
export interface Uploaded {
        folder: string
        count: number
}
const pick = (directory: boolean) =>
        new Promise<File[]>((res) => {
                const input = document.createElement('input') as any
                input.type = 'file'
                input.multiple = true
                input.webkitdirectory = directory
                input.oncancel = () => res([])
                input.onchange = () => res(Array.from(input.files ?? []))
                input.click()
        })
const save = (id: string, name: string) => {
        const a = document.createElement('a')
        a.href = url(id)
        a.download = name
        document.body.appendChild(a)
        a.click()
        a.remove()
}
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms))
export const uploadFiles = async ({ parent = '' }: { parent?: string }, ai: any): Promise<string> => {
        const files = await pick(false)
        if (files.length === 0) return 'upload canceled'
        await storeFiles(ai, files.map((f) => ({ path: f.name, file: f })), parent)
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
        const kids = (ai.scan('files/') as Entry[]).filter((x) => (id === '' || x.id.startsWith(`${id}/`)) && !x.kind.startsWith('folder') && !x.trashed)
        for (const x of kids) {
                save(x.id, x.name)
                await delay(300)
        }
        return `downloaded ${kids.length} files`
}
