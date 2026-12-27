import { r2Files } from './files.ts'
import { serve } from './serve.ts'

const _hex = (bytes: ArrayBuffer) => [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')

export const r2Assets = (bucket: any, prefix: string) => {
        const _files = r2Files(bucket, `${prefix}/a`)
        return {
                get: (id: string) => _files.get(id),
                async put(bytes: Uint8Array, type: string) {
                        const _id = _hex(await crypto.subtle.digest('SHA-256', bytes as any))
                        await _files.put(_id, bytes, { type })
                        return _id
                },
                serve: (id: string, given: Headers, scope: 'private' | 'public') => serve(_files, id, given, `${scope}, max-age=31536000, immutable`),
        }
}
