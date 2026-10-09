import type { Obj } from '../../../types'
import type { Entry, Storage } from './types'
const TRASH = '.trash'
const OWNER = '自分'
const KINDS = ['folder', 'pdf', 'mp4', 'jpg', 'xlsx', 'file']
const QUOTA = 15360
const GB = 1073741824
const MB = 1048576
const KB = 1024
const tree = { home: '.home', files: '.files', open: '.open' }
const pad = (n: number) => String(n).padStart(2, '0')
const stamp = (iso: string | number | Date): string => {
        const at = new Date(iso)
        const now = new Date()
        if (at.toDateString() === now.toDateString()) return `${at.getHours()}:${pad(at.getMinutes())}`
        if (at.getFullYear() === now.getFullYear()) return `${at.getMonth() + 1}月${at.getDate()}日`
        return `${at.getFullYear()}/${pad(at.getMonth() + 1)}/${pad(at.getDate())}`
}
const sizeOf = (bytes: number): string => {
        if (bytes >= MB) return `${(bytes / MB).toFixed(1)} MB`
        if (bytes >= KB) return `${Math.round(bytes / KB)} KB`
        return `${bytes} B`
}
const usageOf = (bytes: number): string => (bytes >= GB ? `${(bytes / GB).toFixed(2)} GB` : `${Math.round(bytes / MB)} MB`)
const usage = (bytes: number): Storage => ({ used: bytes / MB, total: QUOTA, text: `15 GB 中 ${usageOf(bytes)} を使用` })
const unique = (name: string, taken: Set<string>): string => {
        if (!taken.has(name)) return name
        const dot = name.lastIndexOf('.')
        const stem = dot > 0 ? name.slice(0, dot) : name
        const ext = dot > 0 ? name.slice(dot) : ''
        let n = 1
        while (taken.has(`${stem}(${n})${ext}`)) n++
        return `${stem}(${n})${ext}`
}
const pathname = (name: string, parent: string): string => (parent === '' ? name : `${parent}/${name}`)
const parentOf = (id: string): string => id.split('/').slice(0, -1).join('/')
const basename = (id: string): string => id.split('/').pop() ?? ''
const idOf = (o: Obj): string => (o.path.endsWith('/') ? o.path.slice(0, -1) : o.path)
const ancestors = (id: string): string[] =>
        id
                .split('/')
                .slice(0, -1)
                .map((_, i, segs) => segs.slice(0, i + 1).join('/'))
                .filter((dir) => dir !== TRASH)
const extOf = (name: string) => (name.includes('.') ? (name.split('.').pop() ?? '').toLowerCase() : '')
const kindOf = (name: string) => {
        const ext = extOf(name)
        if (ext === 'pdf') return 'pdf'
        if (ext === 'mp4' || ext === 'mov' || ext === 'webm') return 'mp4'
        if (ext === 'jpg' || ext === 'jpeg' || ext === 'png' || ext === 'gif') return 'jpg'
        if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') return 'xlsx'
        return 'file'
}
const isFolder = (e: { kind: string }) => e.kind.startsWith('folder')
const isEditor = (kind: string) => !KINDS.includes(kind)
const entryOf = (o: Obj, prev?: Entry): Entry => {
        const id = idOf(o)
        const trashed = id.startsWith(`${TRASH}/`)
        const rel = trashed ? id.slice(TRASH.length + 1) : id
        const name = basename(rel)
        const kind = o.kind ?? prev?.kind ?? (o.path.endsWith('/') ? 'folder' : kindOf(name))
        const size = kind.startsWith('folder') ? '—' : sizeOf(o.size)
        return { owner: OWNER, ...prev, id, name, kind, date: stamp(o.date), iso: o.date, size, bytes: o.size, parent: parentOf(rel), trashed }
}
const freeName = (name: string, rows: Entry[], parent: string, trashed = false): string => unique(name, new Set(rows.filter((x) => x.parent === parent && !!x.trashed === trashed).map((x) => x.name)))
const mirror = (ai: any, o: Obj): Entry => {
        const e = entryOf(o, ai[`files/${idOf(o)}`])
        ai[`files/${e.id}`] = e
        ancestors(e.id).forEach((dir) => {
                if (!ai[`files/${dir}`]) ai[`files/${dir}`] = entryOf({ path: `${dir}/`, size: 0, date: o.date })
        })
        return e
}
export { TRASH as trash, OWNER as owner, tree, mirror, usage }
export const path = { pathname, parentOf, basename, ancestors, extOf, kindOf, isFolder, isEditor, freeName }
