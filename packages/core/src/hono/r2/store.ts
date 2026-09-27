import { putObject } from './utils'
export interface Obj {
        path: string
        size: number
        date: string
        kind?: string
        etag?: string
}
type R2Bucket = any
type R2Object = any
export const createR2 = (bucket: R2Bucket) => {
        const key = (sub: string, path: string) => `${sub}/${path}`
        const objOf = (sub: string, o: R2Object): Obj => ({ path: o.key.slice(sub.length + 1), size: o.size, date: o.uploaded.toISOString(), kind: o.customMetadata?.kind, etag: o.etag })
        const list = async (sub: string, prefix = '', cursor?: string): Promise<Obj[]> => {
                const res = await bucket.list({ prefix: key(sub, prefix), include: ['customMetadata'], cursor })
                const out = res.objects.map((o: any) => objOf(sub, o))
                if (!res.truncated) return out
                return [...out, ...(await list(sub, prefix, res.cursor))]
        }
        return {
                list,
                get: (sub: string, path: string) => bucket.get(key(sub, path)),
                head: (sub: string, path: string) => bucket.head(key(sub, path)),
                async put(sub: string, path: string, body: any, meta: any = {}): Promise<Obj> {
                        return objOf(sub, (await putObject(bucket, key(sub, path), body, meta)) as R2Object)
                },
                async move(sub: string, from: string, to: string) {
                        const objs = (await list(sub, from)).filter((o) => o.path === from || o.path.startsWith(`${from}/`))
                        for (const o of objs) {
                                const obj = await bucket.get(key(sub, o.path))
                                if (!obj) continue
                                await bucket.put(key(sub, to + o.path.slice(from.length)), obj.body, { httpMetadata: obj.httpMetadata, customMetadata: obj.customMetadata })
                                await bucket.delete(key(sub, o.path))
                        }
                },
                async remove(sub: string, path: string) {
                        const objs = (await list(sub, path)).filter((o) => o.path === path || o.path.startsWith(`${path}/`))
                        await Promise.all(objs.map((o) => bucket.delete(key(sub, o.path))))
                },
        }
}
export type Store = ReturnType<typeof createR2>
