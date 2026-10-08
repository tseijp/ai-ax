import { RECENT, TRASH } from '../const'
import { isFolder } from './path'
import type { Entry } from '../types'
export interface Seg {
        name: string
        path: string
}
const byName = (a: Entry, b: Entry) => a.name.localeCompare(b.name)
const byDate = (a: Entry, b: Entry) => b.iso.localeCompare(a.iso)
export const treeOf = (files: Entry[], parent: string): Entry[] => {
        const kids = files.filter((e) => e.parent === parent && !e.trashed)
        return [...kids.filter(isFolder).sort(byName), ...kids.filter((e) => !isFolder(e)).sort(byName)]
}
export const kindRows = (files: Entry[], kinds: string[]): Entry[] => files.filter((e) => !e.trashed && kinds.includes(e.kind)).sort(byName)
export const recentRows = (files: Entry[]): Entry[] =>
        files
                .filter((e) => !e.trashed && !isFolder(e))
                .sort(byDate)
                .slice(0, RECENT)
export const trashRows = (files: Entry[]): Entry[] => files.filter((e) => e.trashed)
export const storageRows = (files: Entry[]): Entry[] => files.filter((e) => !e.trashed && !isFolder(e)).sort((a, b) => b.bytes - a.bytes)
export const folderRows = (files: Entry[], folder: string): Entry[] => files.filter((e) => !e.trashed && e.parent === folder)
export const crumbSegs = (path: string, trash = 'ゴミ箱'): Seg[] => {
        const segs = path.split('/').filter(Boolean)
        return segs.map((name, i) => ({ name: i === 0 && name === TRASH ? trash : name, path: segs.slice(0, i + 1).join('/') }))
}
export const modeRows = (files: Entry[], mode: string, folder: string, kinds: string[]): Entry[] => {
        if (mode === 'trash') return trashRows(files)
        if (mode === 'recent') return recentRows(files)
        if (mode === 'storage') return storageRows(files)
        if (kinds.length > 0) return kindRows(files, kinds)
        return folderRows(files, folder)
}
export const orderRows = (rows: Entry[], mode: string): Entry[] => {
        if (mode === 'storage') return rows
        return [...rows].sort((a, b) => Number(isFolder(b)) - Number(isFolder(a)) || byDate(a, b))
}
export const usedOf = (files: Entry[]): number => files.filter((e) => !isFolder(e)).reduce((n, e) => n + e.bytes, 0)
