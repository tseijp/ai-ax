import { config } from './config'
import { sizeOf, stamp, unique } from '../share/date'
import type { Entry, Obj } from './types'
export const pathname = (name: string, parent: string): string => (parent === '' ? name : `${parent}/${name}`)
export const parentOf = (id: string): string => id.split('/').slice(0, -1).join('/')
export const idOf = (o: Obj): string => (o.path.endsWith('/') ? o.path.slice(0, -1) : o.path)
export const ancestors = (id: string): string[] =>
        id
                .split('/')
                .slice(0, -1)
                .map((_, i, segs) => segs.slice(0, i + 1).join('/'))
                .filter((dir) => dir !== config.trash)
export const extOf = (name: string) => (name.includes('.') ? (name.split('.').pop() ?? '').toLowerCase() : '')
export const kindOf = (name: string) => {
        const ext = extOf(name)
        if (ext === 'pdf') return 'pdf'
        if (ext === 'mp4' || ext === 'mov' || ext === 'webm') return 'mp4'
        if (ext === 'jpg' || ext === 'jpeg' || ext === 'png' || ext === 'gif') return 'jpg'
        if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') return 'xlsx'
        return 'file'
}
export const entryOf = (o: Obj, prev?: Entry): Entry => {
        const id = idOf(o)
        const trashed = id.startsWith(`${config.trash}/`)
        const rel = trashed ? id.slice(config.trash.length + 1) : id
        const name = rel.split('/').pop()!
        const kind = o.kind ?? prev?.kind ?? (o.path.endsWith('/') ? 'folder' : kindOf(name))
        const size = kind.startsWith('folder') ? '—' : sizeOf(o.size)
        return { owner: '自分', ...prev, id, name, kind, date: stamp(o.date), iso: o.date, size, bytes: o.size, parent: parentOf(rel), trashed }
}
export const freeName = (name: string, rows: Entry[], parent: string, trashed = false): string =>
        unique(
                name,
                new Set(
                        rows
                                .filter((x) => x.parent === parent && !!x.trashed === trashed)
                                .map((x) => x.name),
                ),
        )
