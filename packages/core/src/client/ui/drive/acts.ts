import { config } from './config'
import { r2 } from './client'
import { ancestors, entryOf, freeName, idOf, kindOf, pathname } from './path'
import { usedOf } from './tree'
import { quota } from '../share/const'
import { usageOf } from '../share/date'
import type { Entry } from './types'
const rows = (ai: any): Entry[] => ai.scan('files/')
export const mirrorFile = (ai: any, o: any): Entry => {
        const e = entryOf(o, ai[`files/${idOf(o)}`])
        ai[`files/${e.id}`] = e
        ancestors(e.id).forEach((dir) => {
                if (!ai[`files/${dir}`]) ai[`files/${dir}`] = entryOf({ path: `${dir}/`, size: 0, date: o.date })
        })
        return e
}
export const saveFile = async (ai: any, kind: string, name: string, parent: string, body: any, site?: string): Promise<Entry> => {
        const title = freeName(name.replace(/^\.+/, '') || '無題のファイル', rows(ai), parent)
        const id = pathname(title, parent)
        const draft = { path: kind.startsWith('folder') ? `${id}/` : id, size: body?.size ?? 0, date: new Date().toISOString(), kind }
        mirrorFile(ai, draft)
        return mirrorFile(ai, await r2.put(draft.path, body, { kind, site, type: body?.type }))
}
export const mkdirp = async (ai: any, path: string, base = ''): Promise<string> => {
        let dir = base
        for (const name of path.split('/').filter(Boolean)) {
                const found = ai[`files/${pathname(name, dir)}`] as Entry | undefined
                dir = found?.kind.startsWith('folder') ? found.id : (await saveFile(ai, 'folder', name, dir, '')).id
        }
        return dir
}
export const storeFiles = async (ai: any, items: { path: string; file: File | null }[], base: string) => {
        for (const { path, file } of items) {
                const segs = path.split('/').filter(Boolean)
                const name = segs.pop()!
                const parent = await mkdirp(ai, segs.join('/'), base)
                if (!file) await mkdirp(ai, name, parent)
                if (file) await saveFile(ai, kindOf(name), name, parent, file)
        }
}
export const syncFiles = async (_input: any, ai: any): Promise<string> => {
        const objs = await r2.list()
        const alive = new Set<string>()
        for (const o of objs) {
                const e = mirrorFile(ai, o)
                alive.add(e.id)
                ancestors(e.id).forEach((dir) => alive.add(dir))
        }
        rows(ai).forEach((x) => !alive.has(x.id) && delete ai[`files/${x.id}`])
        const used = objs.reduce((n, o) => n + o.size, 0)
        ai.storage = { used: used / 1048576, total: quota, text: `15 GB 中 ${usageOf(used)} を使用` }
        return `synced ${objs.length} objects`
}
export const moveFile = async ({ id, dir }: { id: string; dir: string }, ai: any): Promise<string> => {
        const e = ai[`files/${id}`] as Entry | undefined
        if (!e || e.trashed) return `not found: ${id}`
        if (e.parent === dir) return `already in ${dir === '' ? 'root' : dir}`
        if (e.kind.startsWith('folder') && (dir === id || dir.startsWith(`${id}/`))) return `cannot move ${e.name} into itself`
        const fresh = freeName(e.name, rows(ai), dir)
        const to = pathname(fresh, dir)
        await r2.move(id, to)
        delete ai[`files/${id}`]
        ai[`files/${to}`] = { ...e, id: to, name: fresh, parent: dir }
        rows(ai).forEach((x) => {
                if (!x.id.startsWith(`${id}/`)) return
                delete ai[`files/${x.id}`]
                const kid = { ...x, id: to + x.id.slice(id.length), parent: to + x.parent.slice(id.length) }
                ai[`files/${kid.id}`] = kid
        })
        return `moved ${fresh} to ${dir === '' ? 'root' : dir}`
}
export const removeFile = async ({ id }: { id: string }, ai: any): Promise<string> => {
        const e = ai[`files/${id}`] as Entry | undefined
        if (!e) return `not found: ${id}`
        if (e.trashed) {
                delete ai[`files/${id}`]
                rows(ai).forEach((x) => x.id.startsWith(`${id}/`) && delete ai[`files/${x.id}`])
                await r2.remove(id)
                return `deleted ${e.name}`
        }
        const fresh = freeName(e.name, rows(ai), e.parent, true)
        const rel = pathname(fresh, e.parent)
        await r2.move(id, `${config.trash}/${rel}`)
        delete ai[`files/${id}`]
        ai[`files/${config.trash}/${rel}`] = { ...e, id: `${config.trash}/${rel}`, name: fresh, trashed: true }
        rows(ai).forEach((x) => {
                if (!x.id.startsWith(`${id}/`)) return
                delete ai[`files/${x.id}`]
                const kid = { ...x, id: `${config.trash}/${rel}${x.id.slice(id.length)}`, parent: rel + x.parent.slice(id.length), trashed: true }
                ai[`files/${kid.id}`] = kid
        })
        return `trashed ${e.name}`
}
export const restoreFile = async ({ id }: { id: string }, ai: any): Promise<string> => {
        const e = ai[`files/${id}`] as Entry | undefined
        if (!e?.trashed) return `not trashed: ${id}`
        const parent = await mkdirp(ai, e.parent)
        const fresh = freeName(e.name, rows(ai), parent)
        const to = pathname(fresh, parent)
        await r2.move(id, to)
        delete ai[`files/${id}`]
        const back: any = { ...e, id: to, name: fresh, parent }
        delete back.trashed
        ai[`files/${to}`] = back
        return `restored ${fresh}`
}
export const renameFile = async ({ id, name }: { id: string; name: string }, ai: any): Promise<string> => {
        const e = ai[`files/${id}`] as Entry | undefined
        if (!e) return `not found: ${id}`
        const safe = name.replace(/^\.+/, '') || e.name
        const fresh = freeName(safe, rows(ai), e.parent)
        const to = pathname(fresh, e.parent)
        await r2.move(id, to)
        delete ai[`files/${id}`]
        ai[`files/${to}`] = { ...e, id: to, name: fresh }
        rows(ai).forEach((x) => {
                if (!x.id.startsWith(`${id}/`)) return
                delete ai[`files/${x.id}`]
                const kid = { ...x, id: to + x.id.slice(id.length), parent: to + x.parent.slice(id.length) }
                ai[`files/${kid.id}`] = kid
        })
        return `renamed to ${fresh}`
}
export const emptyTrash = async (_input: any, ai: any): Promise<string> => {
        const rest = rows(ai).filter((x) => x.trashed)
        rest.forEach((x) => delete ai[`files/${x.id}`])
        const objs = await r2.list(`${config.trash}/`)
        await Promise.all(objs.map((o) => r2.remove(o.path)))
        return `emptied ${rest.length} items`
}
export const usedBytes = (ai: any) => usedOf(rows(ai))
export const createFile = ({ kind, name, parent }: { kind: string; name?: string; parent?: string }, ai: any): Promise<Entry> => {
        const dir = parent ?? (ai.mode === '' ? ai.folder : '')
        return saveFile(ai, kind, name ?? '無題のファイル', dir, '', config.editors.includes(kind) ? crypto.randomUUID() : undefined)
}
export const togglePin = ({ id }: { id: string }, ai: any): string => {
        const e = ai[`files/${id}`] as Entry | undefined
        if (!e) return `not found: ${id}`
        ai[`files/${id}`] = { ...e, pinned: !e.pinned }
        return `${e.name} pinned: ${!e.pinned}`
}
