import { config } from './config'
import type { Entry } from './types'
export const isFolder = (e: Entry) => e.kind.startsWith('folder')
const byName = (a: Entry, b: Entry) => a.name.localeCompare(b.name)
const byDate = (a: Entry, b: Entry) => b.iso.localeCompare(a.iso)
export const treeOf = (files: Entry[], parent: string): Entry[] => {
        const kids = files.filter((e) => e.parent === parent && !e.trashed)
        return [...kids.filter(isFolder).sort(byName), ...kids.filter((e) => !isFolder(e)).sort(byName)]
}
export const kindRows = (files: Entry[], kind: string): Entry[] => files.filter((e) => !e.trashed && e.kind === kind).sort(byDate)
export const recentRows = (files: Entry[]): Entry[] =>
        files
                .filter((e) => !e.trashed && !isFolder(e))
                .sort(byDate)
                .slice(0, 12)
export const trashRows = (files: Entry[]): Entry[] => files.filter((e) => e.trashed)
export const storageRows = (files: Entry[]): Entry[] => files.filter((e) => !e.trashed && !isFolder(e)).sort((a, b) => b.bytes - a.bytes)
export const folderRows = (files: Entry[], folder: string): Entry[] => files.filter((e) => !e.trashed && e.parent === folder)
export const crumbSegs = (path: string): { name: string; path: string }[] => {
        const segs = path.split('/').filter(Boolean)
        return segs.map((name, i) => ({ name: i === 0 && name === config.trash ? 'ゴミ箱' : name, path: segs.slice(0, i + 1).join('/') }))
}
export const modeRows = (files: Entry[], mode: string, folder: string, service: string): Entry[] => {
        if (mode === 'trash') return trashRows(files)
        if (mode === 'recent') return recentRows(files)
        if (mode === 'storage') return storageRows(files)
        if (mode === service) return kindRows(files, service)
        return folderRows(files, folder)
}
export const usedOf = (files: Entry[]): number => files.filter((e) => !isFolder(e)).reduce((n, e) => n + e.bytes, 0)
