import * as drive from '../../../model'
import type { Entry } from '../../../types'
export interface Seg {
        name: string
        path: string
}
const RECENT = 12
const SUGGEST = 3
const DAY = 86400000
const { extOf, isFolder } = drive.path
const byName = (a: Entry, b: Entry) => a.name.localeCompare(b.name)
const byDate = (a: Entry, b: Entry) => b.iso.localeCompare(a.iso)
const within = (iso: string, updated: string) => {
        const d = new Date(iso)
        const now = new Date()
        if (updated === 'today') return d.toDateString() === now.toDateString()
        if (updated === 'week') return now.getTime() - d.getTime() < 7 * DAY
        if (updated === 'month') return now.getTime() - d.getTime() < 30 * DAY
        if (updated === 'year') return d.getFullYear() === now.getFullYear()
        if (updated === 'last-year') return d.getFullYear() === now.getFullYear() - 1
        return true
}
export const treeOf = (files: Entry[], parent: string): Entry[] => {
        const kids = files.filter((e) => e.parent === parent && !e.trashed)
        return [...kids.filter(isFolder).sort(byName), ...kids.filter((e) => !isFolder(e)).sort(byName)]
}
export const kindRows = (files: Entry[], kinds: string[]): Entry[] => files.filter((e) => !e.trashed && kinds.includes(e.kind)).sort(byName)
export const modeRows = (files: Entry[], mode: string, folder: string, kinds: string[]): Entry[] => {
        if (mode === 'trash') return files.filter((e) => e.trashed)
        if (mode === 'recent')
                return files
                        .filter((e) => !e.trashed && !isFolder(e))
                        .sort(byDate)
                        .slice(0, RECENT)
        if (mode === 'storage') return files.filter((e) => !e.trashed && !isFolder(e)).sort((a, b) => b.bytes - a.bytes)
        if (kinds.length > 0) return kindRows(files, kinds)
        return files.filter((e) => !e.trashed && e.parent === folder)
}
export const orderRows = (rows: Entry[], mode: string): Entry[] => {
        if (mode === 'storage') return rows
        return [...rows].sort((a, b) => Number(isFolder(b)) - Number(isFolder(a)) || byDate(a, b))
}
export const chipRows = (rows: Entry[], f: Record<string, string>, query: string): Entry[] => {
        let out = rows
        if (f.kind) out = out.filter((e) => e.kind === f.kind)
        if (f.user === 'mine') out = out.filter((e) => e.owner === drive.owner)
        if (f.user === 'others') out = out.filter((e) => e.owner !== drive.owner)
        if (f.updated) out = out.filter((e) => within(e.iso, f.updated))
        if (f.ext) out = out.filter((e) => extOf(e.name) === f.ext)
        if (query !== '') out = out.filter((e) => e.name.toLowerCase().includes(query.toLowerCase()))
        return out
}
export const extsOf = (rows: Entry[]): string[] => [...new Set(rows.map((e) => extOf(e.name)).filter((x) => x !== ''))]
export const suggestRows = (files: Entry[], folder: string): Entry[] => {
        const scope = files.filter((e) => !e.trashed && (!isFolder(e) || !!e.pinned) && (folder === '' || e.id.startsWith(`${folder}/`)))
        return scope.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || byDate(a, b)).slice(0, SUGGEST)
}
export const typeOf = (e: Entry): string => {
        if (isFolder(e)) return ''
        const ext = extOf(e.name)
        if (ext !== '') return ext
        if (e.kind === 'file') return ''
        return e.kind
}
export const crumbSegs = (path: string, trash: string): Seg[] => {
        const segs = path.split('/').filter(Boolean)
        return segs.map((name, i) => ({ name: i === 0 && name === drive.trash ? trash : name, path: segs.slice(0, i + 1).join('/') }))
}
