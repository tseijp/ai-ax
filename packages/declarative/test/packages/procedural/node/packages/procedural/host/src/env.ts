export interface Remote {
        fetch: (request: Request) => any
        destroy?: () => any
}

export interface Kit {
        bucket: any
        remote: (name: string) => Remote
}

const _EMPTY = { results: [], success: true, meta: {} }

const _LOST = () => Promise.reject(new Error('unavailable binding'))

const _statement = (): any => {
        const self: any = { bind: () => self, all: async () => _EMPTY, run: async () => _EMPTY, raw: async () => [], first: async () => null }
        return self
}

const _stub = (remote: Remote) => ({ fetch: async (request: Request) => remote.fetch(request), destroy: async () => remote.destroy?.() })

const _binding = (name: string, { bucket, remote }: Kit) => {
        const named = (id: any) => _stub(remote(`${name}/${id?.name ?? id}`))
        const found: Record<string, any> = {
                head: bucket.head,
                put: bucket.put,
                delete: bucket.delete,
                list: bucket.list,
                get: (key: any, options: any) => (typeof key === 'string' ? bucket.get(key, options) : named(key)),
                idFromName: (room: string) => ({ name: room, toString: () => room }),
                getByName: named,
                prepare: _statement,
                batch: async (list: any[]) => list.map(() => _EMPTY),
                toString: () => name,
                valueOf: () => name,
        }
        return new Proxy(found, { get: (target, key) => (typeof key === 'symbol' ? undefined : (target[key] ?? _LOST)) })
}

export const envOf = (kit: Kit): any => new Proxy({} as Record<string, any>, { get: (target, key) => (typeof key === 'symbol' ? undefined : (target[key] ??= _binding(key, kit))) })
