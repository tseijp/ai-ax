type Serve = (request: any[]) => Promise<any>

const _bytesOf = async (value: any): Promise<Uint8Array> => {
        if (value === null || value === undefined) return new Uint8Array(0)
        if (typeof value === 'string') return new TextEncoder().encode(value)
        if (value instanceof Uint8Array) return value
        if (value instanceof ArrayBuffer) return new Uint8Array(value)
        if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength)
        return new Uint8Array(await new Response(value).arrayBuffer())
}

const _condOf = (onlyIf: any): string | null => {
        const header = (name: string) => (typeof onlyIf?.get === 'function' ? onlyIf.get(name) : null)
        const match = header('if-match') ?? onlyIf?.etagMatches ?? null
        const none = header('if-none-match') ?? onlyIf?.etagDoesNotMatch ?? null
        if (match) return String(match).replace(/"/g, '')
        return none ? '' : null
}

const _headOf = (found: any) => ({
        key: found.key,
        size: found.size,
        etag: found.tag,
        httpEtag: `"${found.tag}"`,
        version: found.tag,
        uploaded: new Date(found.at),
        customMetadata: found.meta.custom ?? {},
        httpMetadata: found.meta.http ?? {},
})

const _bodyOf = (found: any) => ({
        ..._headOf(found),
        body: new Response(found.bytes).body,
        arrayBuffer: async () => found.bytes.buffer.slice(found.bytes.byteOffset, found.bytes.byteOffset + found.bytes.byteLength),
        text: async () => new TextDecoder().decode(found.bytes),
        json: async () => JSON.parse(new TextDecoder().decode(found.bytes)),
        blob: async () => new Blob([found.bytes]),
})

export const bucketOf = (serve: Serve, store: string, id: string) => ({
        async get(key: string, options: any = {}) {
                const found = await serve(['get', store, id, key, options.range?.offset ?? 0, options.range?.length])
                return found ? _bodyOf(found) : null
        },
        async head(key: string) {
                const found = await serve(['head', store, id, key])
                return found ? _headOf(found) : null
        },
        async put(key: string, value: any, options: any = {}) {
                const meta = { custom: options.customMetadata ?? {}, http: options.httpMetadata ?? {} }
                const found = await serve(['put', store, id, key, await _bytesOf(value), _condOf(options.onlyIf), meta])
                return found ? _headOf(found) : null
        },
        async delete(keys: string | string[]) {
                await serve(['delete', store, id, [keys].flat()])
        },
        async list(options: any = {}) {
                const found: any[] = await serve(['list', store, id, options.prefix ?? ''])
                return { objects: found.map(_headOf), truncated: false, delimitedPrefixes: [] }
        },
})
