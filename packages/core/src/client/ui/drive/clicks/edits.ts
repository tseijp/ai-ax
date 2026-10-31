import * as drive from '../utils/model'
import { r2 } from './r2'
import { mkdirp, relocate } from './files'
import type { Deps, Entry } from '../types'
const { ancestors, freeName, pathname } = drive.path
const rows = (ai: any): Entry[] => ai.scan('files/')
export const syncFiles = async (_input: any, ai: any): Promise<string> => {
        const objs = await r2.list()
        const alive = new Set<string>()
        for (const o of objs) {
                const e = drive.mirror(ai, o)
                alive.add(e.id)
                ancestors(e.id).forEach((dir) => alive.add(dir))
        }
        rows(ai).forEach((x) => !alive.has(x.id) && delete ai[`files/${x.id}`])
        ai.storage = drive.usage(objs.reduce((n, o) => n + o.size, 0))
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
        relocate(ai, id, to)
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
        const to = `${drive.trash}/${pathname(fresh, e.parent)}`
        await r2.move(id, to)
        delete ai[`files/${id}`]
        ai[`files/${to}`] = { ...e, id: to, name: fresh, trashed: true }
        relocate(ai, id, to, { trashed: true })
        return `trashed ${e.name}`
}
export const restoreFile = async ({ id }: { id: string }, ai: any, deps: Deps): Promise<string> => {
        const e = ai[`files/${id}`] as Entry | undefined
        if (!e?.trashed) return `not trashed: ${id}`
        const parent = await mkdirp(ai, deps.blank, e.parent)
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
        relocate(ai, id, to)
        return `renamed to ${fresh}`
}
export const emptyTrash = async (_input: any, ai: any): Promise<string> => {
        const rest = rows(ai).filter((x) => x.trashed)
        rest.forEach((x) => delete ai[`files/${x.id}`])
        const objs = await r2.list(`${drive.trash}/`)
        await Promise.all(objs.map((o) => r2.remove(o.path)))
        return `emptied ${rest.length} items`
}
