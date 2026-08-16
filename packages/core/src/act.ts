import { PATH_HEADER, SUB_HEADER } from './const'
import type { ActionDef, ActMeta, Grant, Side } from './types'
import type * as Y from 'yjs'
type Action<I, R> = (input: I) => R | Promise<R>
export type Call = (name: string, input: any) => Promise<any>
export const actions = new Map<string, ActionDef>()
export const side: Side = typeof window === 'undefined' ? 'server' : 'client'
let current: Call
export function action<I extends object, R>(load: Action<I, R> | ((input?: I) => any), at: Side, meta: ActMeta) {
        const run = async (input: any) => {
                const loaded = await load(input)
                if (typeof loaded === 'function') return loaded(input)
                if (loaded?.default) return loaded.default(input)
                return loaded
        }
        actions.set(meta.name, { ...meta, side: at, run })
        return (input: I) => current(meta.name, input) as Promise<R>
}
export const init = (doc: Y.Doc, wrap: (run: () => Promise<any>) => Promise<any> = (run) => run()): Call => {
        const reqs = doc.getMap<any>('act-req')
        const ress = doc.getMap<any>('act-res')
        const waiters = new Map<string, (value: any) => void>()
        const respond = async (id: string) => {
                const req = reqs.get(id)
                const def = actions.get(req?.name)
                if (!def || def.side !== side) return
                reqs.delete(id)
                ress.set(id, { value: await wrap(() => def.run(req.input)) })
        }
        const resolve = (id: string) => {
                const waiter = waiters.get(id)
                if (!waiter || !ress.has(id)) return
                waiters.delete(id)
                waiter(ress.get(id).value)
                ress.delete(id)
        }
        reqs.observe((e) => e.keysChanged.forEach(respond))
        ress.observe((e) => e.keysChanged.forEach(resolve))
        current = (name, input) => {
                const def = actions.get(name)!
                if (def.side === side || def.side === 'both') return def.run(input)
                return new Promise((res) => {
                        const id = crypto.randomUUID()
                        waiters.set(id, res)
                        reqs.set(id, { name, input })
                })
        }
        return current
}
export const grantOf = (request: Request): Grant => {
        return {
                sub: request.headers.get(SUB_HEADER) ?? '',
                path: decodeURIComponent(request.headers.get(PATH_HEADER) ?? ''),
        }
}
export const serve = async (request: Request, call: Call): Promise<Response> => {
        if (request.method !== 'POST') return new Response('Not Found', { status: 404 })
        const { name, input } = (await request.json()) as { name: string; input: any }
        return Response.json({ ok: true, result: await call(name, input) })
}
