import { DAY, OWNER, SUGGEST } from '../const'
import { extOf, isFolder } from './path'
import type { Entry } from '../types'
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
export const chipRows = (rows: Entry[], f: Record<string, string>, query: string): Entry[] => {
        let out = rows
        if (f.kind) out = out.filter((e) => e.kind === f.kind)
        if (f.user === 'mine') out = out.filter((e) => e.owner === OWNER)
        if (f.user === 'others') out = out.filter((e) => e.owner !== OWNER)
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
