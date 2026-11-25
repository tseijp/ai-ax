import { fire, snap } from '@ai-ax/client-ui-share'
import { AREA, localOf, storageUrl } from '@ai-ax/client-ui-drive-share'

export interface Dropped {
        path: string
        file: File | null
}

const _GAP = 300

const _join = (name: string, parent: string) => (parent === '' ? name : `${parent}/${name}`)

const _batch = (reader: FileSystemDirectoryReader) => new Promise<FileSystemEntry[]>((done) => reader.readEntries(done))

const _all = async (reader: FileSystemDirectoryReader): Promise<FileSystemEntry[]> => {
        const found = await _batch(reader)
        return found.length === 0 ? [] : [...found, ...(await _all(reader))]
}

const _visit = async (entry: FileSystemEntry, base: string): Promise<Dropped[]> => {
        const path = _join(entry.name, base)
        if (entry.isFile) return [{ path, file: await new Promise<File>((done) => (entry as FileSystemFileEntry).file(done)) }]
        const kids = await _all((entry as FileSystemDirectoryEntry).createReader())
        const below: Dropped[][] = []
        for (const kid of kids) below.push(await _visit(kid, path))
        return [{ path, file: null }, ...below.flat()]
}

const _choose = (isTree: boolean) =>
        new Promise<File[]>((done) => {
                const input = Object.assign(document.createElement('input'), { type: 'file', multiple: true, webkitdirectory: isTree }) as any
                input.oncancel = () => done([])
                input.onchange = () => done(Array.from(input.files ?? []))
                input.click()
        })

export const isFileDrag = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files')

export const walk = async (transfer: DataTransfer | null): Promise<Dropped[]> => {
        const roots = Array.from(transfer?.items ?? []).map((item) => item.webkitGetAsEntry()).filter((entry): entry is FileSystemEntry => !!entry)
        const found: Dropped[][] = []
        for (const root of roots) found.push(await _visit(root, ''))
        return found.flat()
}

export const send = async (items: Dropped[], dir: string, isEnter: boolean) => {
        const { limit, refuse } = localOf(snap())
        const top = items[0]?.path.split('/') ?? []
        if (items.some(({ file }) => (file?.size ?? 0) > limit)) return void window.alert(refuse)
        for (const { path, file } of items) await fetch(`${storageUrl(_join(path, dir))}${file ? '' : '?kind=folder'}`, { method: 'POST', headers: file?.type ? { 'content-type': file.type } : undefined, body: file ?? '' })
        fire(AREA, { type: 'uploaded', dir, top: top.length > 1 ? _join(top[0], dir) : '', count: items.length, isEnter })
}

export const pick = async ({ dir, isTree, isEnter }: { dir: string; isTree: boolean; isEnter: boolean }) => {
        const files = await _choose(isTree)
        await send(files.map((file: any) => ({ path: file.webkitRelativePath || file.name, file })), dir, isEnter)
        return files.length
}

export const save = async (pairs: [id: string, name: string][]) => {
        for (const [id, name] of pairs) {
                const anchor = Object.assign(document.createElement('a'), { href: storageUrl(id), download: name })
                document.body.appendChild(anchor)
                anchor.click()
                anchor.remove()
                await new Promise((done) => setTimeout(done, pairs.length > 1 ? _GAP : 0))
        }
        return pairs.length
}
