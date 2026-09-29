import { config } from './config'
import type { Entry, Obj } from './types'
const encode = (path: string) => path.split('/').filter(Boolean).map(encodeURIComponent).join('/')
const safely = <T>(run: Promise<Response>, fallback: T): Promise<T> => run.then((r) => (r.ok ? (r.json() as Promise<T>) : fallback)).catch(() => fallback)
export const url = (path: string) => `${config.base}/${encode(path)}`
export const openPath = (): string => location.pathname.split('/').filter(Boolean).map(decodeURIComponent).join('/')
export const editorUrl = (kind: string, id: string): string => {
        if (kind === config.self) return `${location.origin}/${encode(id)}`
        const host = location.host.replace(new RegExp(`^${config.self}(?=[.-])`), kind)
        const origin = host === location.host ? `https://${kind}.glre.dev` : `https://${host}`
        return `${origin}/${encode(id)}`
}
export const openEntry = ({ id }: { id: string }, ai: any): string => {
        const e = ai[`files/${id}`] as Entry | undefined
        if (!e) return `not found: ${id}`
        if (e.kind.startsWith('folder')) return `folder cannot be opened: ${id}`
        window.open(config.editors.includes(e.kind) ? editorUrl(e.kind, id) : url(id), '_blank')
        return `opened ${e.name} in new tab`
}
export const r2 = {
        list(prefix = ''): Promise<Obj[]> {
                return safely(fetch(`${config.base}?prefix=${encodeURIComponent(prefix)}`), [] as Obj[])
        },
        get(path: string) {
                return fetch(url(path))
        },
        put(path: string, body: any, meta: { kind?: string; site?: string; type?: string } = {}): Promise<Obj> {
                const query = `?kind=${encodeURIComponent(meta.kind ?? '')}&site=${encodeURIComponent(meta.site ?? '')}`
                return safely(fetch(url(path) + query, { method: 'POST', headers: meta.type ? { 'Content-Type': meta.type } : undefined, body }), { path, size: 0, date: new Date().toISOString() } as Obj)
        },
        move(from: string, to: string) {
                return fetch(`${url(from)}?to=${encodeURIComponent(to)}`, { method: 'PUT' })
        },
        remove(path: string) {
                return fetch(url(path), { method: 'DELETE' })
        },
}
