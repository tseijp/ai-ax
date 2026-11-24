import type { Files, Meta, Obj } from './index.ts'

interface Held {
        body: any
        size: number
        date: string
        kind?: string
        site?: string
        type?: string
}

const _isUnder = (path: string, head: string) => path === head || path === `${head}/` || path.startsWith(`${head}/`)

const _custom = ({ kind, site }: Meta) => Object.fromEntries(Object.entries({ kind, site }).filter(([, value]) => value))

export const r2Files = (bucket: any, root: string): Files => {
        const _key = (path: string) => `${root}/${path}`
        const _obj = (found: any): Obj => ({ path: found.key.slice(root.length + 1), size: found.size, date: found.uploaded.toISOString(), kind: found.customMetadata?.kind, site: found.customMetadata?.site, etag: found.etag })
        const _page = async (prefix: string, cursor?: string): Promise<Obj[]> => {
                const found = await bucket.list({ prefix: _key(prefix), include: ['customMetadata'], cursor })
                const objects: Obj[] = found.objects.map(_obj)
                return found.truncated ? [...objects, ...(await _page(prefix, found.cursor))] : objects
        }
        const _under = async (path: string) => (await _page(path)).filter((found) => _isUnder(found.path, path))
        const _copy = async (from: string, to: string) => {
                const found = await bucket.get(_key(from))
                if (found) await bucket.put(_key(to), found.body, { httpMetadata: found.httpMetadata, customMetadata: found.customMetadata })
                await bucket.delete(_key(from))
        }
        return {
                list: _page,
                head: async (path) => bucket.head(_key(path)).then((found: any) => (found ? _obj(found) : null)),
                get: async (path) => bucket.get(_key(path)).then((found: any) => (found ? { body: found.body, type: found.httpMetadata?.contentType ?? '', size: found.size, etag: found.etag } : null)),
                put: async (path, body, meta) => _obj(await bucket.put(_key(path), body, { httpMetadata: meta.type ? { contentType: meta.type } : undefined, customMetadata: _custom(meta) })),
                async move(from, to) {
                        const found = await _under(from)
                        for (const { path } of found) await _copy(path, to + path.slice(from.length))
                        return found.length
                },
                async drop(path) {
                        const found = await _under(path)
                        if (found.length) await bucket.delete(found.map((object) => _key(object.path)))
                        return found.length
                },
        }
}

export const memFiles = (seed: Record<string, Held> = {}): Files & { dump(): Record<string, Held> } => {
        const _objects = new Map<string, Held>(Object.entries(seed))
        let _count = 0
        const _obj = (path: string): Obj => {
                const { size, date, kind, site } = _objects.get(path)!
                return { path, size, date, kind, site, etag: `${path}:${date}` }
        }
        const _under = (path: string) => [..._objects.keys()].filter((key) => _isUnder(key, path))
        return {
                list: async (prefix) => [..._objects.keys()].filter((key) => key.startsWith(prefix)).sort().map(_obj),
                head: async (path) => (_objects.has(path) ? _obj(path) : null),
                get: async (path) => (_objects.has(path) ? { body: _objects.get(path)!.body, type: _objects.get(path)!.type ?? '', size: _obj(path).size, etag: _obj(path).etag! } : null),
                async put(path, body, meta) {
                        _objects.set(path, { body, size: typeof body === 'string' ? body.length : (body?.byteLength ?? body?.size ?? 0), date: new Date(++_count * 1000).toISOString(), ...meta })
                        return _obj(path)
                },
                async move(from, to) {
                        const found = _under(from)
                        found.forEach((key) => (_objects.set(to + key.slice(from.length), _objects.get(key)!), _objects.delete(key)))
                        return found.length
                },
                async drop(path) {
                        const found = _under(path)
                        found.forEach((key) => _objects.delete(key))
                        return found.length
                },
                dump: () => Object.fromEntries(_objects),
        }
}
