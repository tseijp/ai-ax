import { fire } from '@ai-ax/client-share'
import { AREA, storageUrl } from '@ai-ax/client-r2-share'
import { zipped } from '@ai-ax/client-r2-executor-device-gesture-zip'

export interface Dropped {
        path: string
        file: File | null
}

type Saved = [id: string, path: string, bytes: number]

const _GAP = 300

const _KEPT = 60000

const _HEAVY = 1024 ** 3

export const joined = (name: string, parent: string) => (parent === '' ? name : `${parent}/${name}`)

const _batch = (reader: FileSystemDirectoryReader) => new Promise<FileSystemEntry[]>((done) => reader.readEntries(done))

const _all = async (reader: FileSystemDirectoryReader): Promise<FileSystemEntry[]> => {
        const found = await _batch(reader)
        return found.length === 0 ? [] : [...found, ...(await _all(reader))]
}

const _visit = async (entry: FileSystemEntry, base: string): Promise<Dropped[]> => {
        const path = joined(entry.name, base)
        if (entry.isFile) return [{ path, file: await new Promise<File>((done) => (entry as FileSystemFileEntry).file(done)) }]
        const kids = await _all((entry as FileSystemDirectoryEntry).createReader())
        const below: Dropped[][] = []
        for (const kid of kids) below.push(await _visit(kid, path))
        return [{ path, file: null }, ...below.flat()]
}

export const choose = (isTree: boolean) =>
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

const _download = (href: string, name: string) => {
        const anchor = Object.assign(document.createElement('a'), { href, download: name })
        document.body.appendChild(anchor)
        anchor.click()
        anchor.remove()
}

const _packed = async (files: Saved[]) => {
        const bodies: [path: string, bytes: Uint8Array][] = []
        for (const [id, path] of files) {
                fire(AREA, { type: 'sending', part: [bodies.length, files.length, true] })
                bodies.push([path, new Uint8Array(await fetch(storageUrl(id)).then((res) => res.arrayBuffer()))])
        }
        fire(AREA, { type: 'sending', part: null })
        const tops = new Set(files.map(([, path]) => (path.includes('/') ? path.split('/')[0] : '')))
        const url = URL.createObjectURL(zipped(bodies, new Date()))
        _download(url, `${tops.size === 1 && [...tops][0] ? [...tops][0] : 'download'}.zip`)
        setTimeout(() => URL.revokeObjectURL(url), _KEPT)
}

export const save = async (files: Saved[]) => {
        const isSmall = files.reduce((sum, [, , bytes]) => sum + bytes, 0) < _HEAVY
        if (files.length > 1 && isSmall) return _packed(files)
        for (const [id, path] of files) {
                _download(storageUrl(id), path.split('/').pop()!)
                await new Promise((done) => setTimeout(done, files.length > 1 ? _GAP : 0))
        }
}
