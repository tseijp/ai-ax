import type { Journal, Part, Store } from '@ai-ax/server-db-executor'

const _HEAD = 'jot/'

const _DIGITS = 9

const _PART = 120000

const _MANY = 128

const _MAGIC = 0x41584442

const _HEADER = 32

const _digits = (count: number) => String(count).padStart(_DIGITS, '0')

const _chunks = <T>(list: ArrayLike<T> & { slice(from: number, to: number): any }, size: number) => Array.from({ length: Math.ceil(list.length / size) }, (_, at) => list.slice(at * size, (at + 1) * size))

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

export const roomJournal = (storage: any): Journal => {
        let _count = 0
        let _keys: string[] = []
        return {
                add(bytes) {
                        const _head = `${_HEAD}${_digits(_count++)}`
                        const _parts = _chunks(bytes, _PART).map((part, at) => [`${_head}/${_digits(at)}`, part])
                        _keys.push(..._parts.map(([key]) => key))
                        _chunks(_parts, _MANY).forEach((group) => void storage.put(Object.fromEntries(group)))
                },
                async all() {
                        const _found: [string, Uint8Array][] = [...(await storage.list({ prefix: _HEAD }))]
                        const _heads = [...new Set(_found.map(([key]) => key.slice(0, _HEAD.length + _DIGITS)))]
                        _keys = _found.map(([key]) => key)
                        _count = Number(_heads.at(-1)?.slice(_HEAD.length) ?? -1) + 1
                        const _joined = (head: string) => new Blob(_found.filter(([key]) => key.startsWith(head)).map(([, part]) => part as any)).arrayBuffer()
                        return Promise.all(_heads.map((head) => _joined(head).then((bytes) => new Uint8Array(bytes))))
                },
                clear: () => _chunks(_keys.splice(0), _MANY).forEach((group) => void storage.delete(group)),
        }
}
