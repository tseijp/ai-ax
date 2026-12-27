import type { Part, Store } from '@ai-ax/server-db-executor'

const _MAGIC = 0x41584442

const _HEADER = 32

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

export const isImage = (bytes: Uint8Array) => bytes.length > _HEADER && new DataView(bytes.buffer, bytes.byteOffset).getUint32(0) === _MAGIC

export const memStore = (seed: Record<number, Part> = {}): Store & { dump(): Record<number, Part> } => {
        const _objects = new Map<number, Part>(Object.entries(seed).map(([key, part]) => [Number(key), { bytes: part.bytes.slice(), tag: part.tag }]))
        let _count = 0
        return {
                async get(key, offset = 0, length) {
                        const _found = _objects.get(key)
                        if (!_found) return null
                        return { bytes: _found.bytes.slice(offset, length === undefined ? undefined : offset + length), tag: _found.tag }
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
