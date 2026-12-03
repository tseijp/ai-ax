import type { Part, Store } from './types.ts'

const _hex = (bytes: ArrayBuffer) => [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')

export const r2Store = (bucket: any, prefix: string): Store => ({
        async get(key, offset = 0, length) {
                const found = await bucket.get(`${prefix}/${key}`, { range: length === undefined ? { offset } : { offset, length } })
                if (!found) return null
                return { bytes: new Uint8Array(await found.arrayBuffer()), tag: found.etag }
        },
        async put(key, bytes, tag) {
                const onlyIf = new Headers(tag ? { 'if-match': `"${tag}"` } : { 'if-none-match': '*' })
                const saved = await bucket.put(`${prefix}/${key}`, bytes, { onlyIf })
                return saved ? saved.etag : null
        },
        delete: (keys) => bucket.delete(keys.map((key) => `${prefix}/${key}`)),
})

export const memStore = (seed: Record<number, Part> = {}): Store & { dump(): Record<number, Part> } => {
        const _objects = new Map<number, Part>(Object.entries(seed).map(([key, part]) => [Number(key), { bytes: part.bytes.slice(), tag: part.tag }]))
        let _count = 0
        return {
                async get(key, offset = 0, length) {
                        const found = _objects.get(key)
                        if (!found) return null
                        return { bytes: found.bytes.slice(offset, length === undefined ? undefined : offset + length), tag: found.tag }
                },
                async put(key, bytes, tag) {
                        if ((_objects.get(key)?.tag ?? '') !== tag) return null
                        _objects.set(key, { bytes: bytes.slice(), tag: `t${++_count}` })
                        return _objects.get(key)!.tag
                },
                async delete(keys) {
                        keys.forEach((key) => _objects.delete(key))
                },
                dump: () => Object.fromEntries([..._objects].map(([key, part]) => [key, { bytes: part.bytes.slice(), tag: part.tag }])),
        }
}

export const r2Inbox = (bucket: any, prefix: string) => ({
        async put(entry: object) {
                const key = `${prefix}/in/${Date.now().toString(36).padStart(9, '0')}-${crypto.randomUUID()}`
                await bucket.put(key, JSON.stringify(entry), { onlyIf: new Headers({ 'if-none-match': '*' }) })
                return key
        },
        async take(): Promise<[key: string, entry: any][]> {
                const found = await bucket.list({ prefix: `${prefix}/in/` })
                const out: [string, any][] = []
                for (const { key } of [...found.objects].sort((a: any, b: any) => (a.key < b.key ? -1 : 1))) {
                        const body = await bucket.get(key)
                        if (body) out.push([key, await body.json()])
                }
                return out
        },
        drop: async (keys: string[]) => void (keys.length && (await bucket.delete(keys))),
})

export const r2Assets = (bucket: any, prefix: string) => ({
        async put(bytes: Uint8Array, type: string) {
                const id = _hex(await crypto.subtle.digest('SHA-256', bytes as any))
                await bucket.put(`${prefix}/a/${id}`, bytes, { httpMetadata: { contentType: type } })
                return id
        },
        head: (id: string) => bucket.head(`${prefix}/a/${id}`),
        get: (id: string, range?: { offset: number; length: number }) => bucket.get(`${prefix}/a/${id}`, range ? { range } : undefined),
        async wipe() {
                const found = await bucket.list({ prefix: `${prefix}/` })
                if (found.objects.length) await bucket.delete(found.objects.map((object: any) => object.key))
                return found.objects.length
        },
})
