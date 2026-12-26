import type { Files, Meta, Obj } from '@ai-ax/server-r2-executor'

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
                const _found = await bucket.list({ prefix: _key(prefix), include: ['customMetadata'], cursor })
                const _objects: Obj[] = _found.objects.map(_obj)
                return _found.truncated ? [..._objects, ...(await _page(prefix, _found.cursor))] : _objects
        }
        const _under = async (path: string) => (await _page(path)).filter((found) => _isUnder(found.path, path))
        const _copy = async (from: string, to: string) => {
                const _found = await bucket.get(_key(from))
                return _found && _obj(await bucket.put(_key(to), _found.body, { httpMetadata: _found.httpMetadata, customMetadata: _found.customMetadata }))
        }
        return {
                list: _page,
                head: async (path) => bucket.head(_key(path)).then((found: any) => (found ? _obj(found) : null)),
                async get(path, headers) {
                        const _whole = () => bucket.get(_key(path))
                        const _got = await (headers ? bucket.get(_key(path), { range: headers, onlyIf: headers }).catch(_whole) : _whole())
                        return _got && { body: _got.body, type: _got.httpMetadata?.contentType ?? '', size: _got.size, etag: _got.etag, range: headers?.has('range') ? _got.range : undefined }
                },
                put: async (path, body, meta) => _obj(await bucket.put(_key(path), body, { httpMetadata: meta.type ? { contentType: meta.type } : undefined, customMetadata: _custom(meta) })),
                copy: _copy,
                async move(from, to) {
                        const _got = await _under(from)
                        for (const { path } of _got) await _copy(path, to + path.slice(from.length)).then(() => bucket.delete(_key(path)))
                        return _got.length
                },
                async drop(path) {
                        const _got = await _under(path)
                        if (_got.length) await bucket.delete(_got.map((object) => _key(object.path)))
                        return _got.length
                },
        }
}

export const memFiles = (seed: Record<string, Held> = {}): Files & { dump(): Record<string, Held> } => {
        const _objects = new Map<string, Held>(Object.entries(seed))
        let _count = 0
        const _obj = (path: string): Obj => {
                const { size: _size, date: _date, kind: _kind, site: _site } = _objects.get(path)!
                return { path, size: _size, date: _date, kind: _kind, site: _site, etag: `${path}:${_date}` }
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
                async copy(from, to) {
                        const _held = _objects.get(from)
                        if (_held) _objects.set(to, { ..._held, date: new Date(++_count * 1000).toISOString() })
                        return _held ? _obj(to) : null
                },
                async move(from, to) {
                        const _found = _under(from)
                        _found.forEach((key) => (_objects.set(to + key.slice(from.length), _objects.get(key)!), _objects.delete(key)))
                        return _found.length
                },
                async drop(path) {
                        const _found = _under(path)
                        _found.forEach((key) => _objects.delete(key))
                        return _found.length
                },
                dump: () => Object.fromEntries(_objects),
        }
}
