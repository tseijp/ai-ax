import { config } from './config'
import type { Obj } from './types'
const encode = (path: string) => path.split('/').map(encodeURIComponent).join('/')
const safely = <T>(run: Promise<Response>, fallback: T): Promise<T> => run.then((r) => (r.ok ? (r.json() as Promise<T>) : fallback)).catch(() => fallback)
export const url = (path: string) => `${config.base}/${encode(path)}`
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
