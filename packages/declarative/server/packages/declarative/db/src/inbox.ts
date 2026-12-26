const _KNOWN = `select "value" from "_meta" where "key" = 'inbox'`

const _COLS = 'select "name" from pragma_table_info(?1)'

const _hex = (bytes: ArrayBuffer) => [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')

interface Form {
        page: string
        tree: Record<string, any>
}

interface Merge {
        db: (op: any) => Promise<any>
        was: Form
        now: Form
}

const _colsOf = ({ tree }: Form) => new Map(Object.entries(tree).filter(([, item]) => item?.kind === 'field').map(([key, item]) => [key.split('/').pop()!, String(item.col)]))

const _isStray = (entry: any, was: Form) => entry.page !== was.page || !entry.names.some((name: string) => [..._colsOf(was).values()].includes(name))

// @NOTE 回答は公開した時の page と列の名前で届く。layout の item の id で今の名前へ引き直し、消えた列の値だけを除く
const _renamed = (entry: any, { was, now }: Merge) => {
        const [old, live] = [_colsOf(was), _colsOf(now)]
        const names = new Map([...old].map(([id, name]) => [name, live.get(id) ?? name]))
        return entry.page === was.page ? { page: now.page, names: entry.names.map((name: string) => names.get(name) ?? name) } : { page: entry.page, names: entry.names }
}

const _absorbed = async (entry: any, input: Merge): Promise<boolean> => {
        const { page, names } = _renamed(entry, input)
        const cols: string[][] = await input.db({ type: 'query', text: _COLS, params: [page] })
        const kept = names.map((name: string, at: number) => [name, at]).filter(([name]: any) => cols.some(([col]) => col === name))
        const rows = entry.rows.map((row: any[]) => kept.map(([, at]: any) => row[at]))
        return kept.length > 0 && input.db({ type: 'absorb', page, names: kept.map(([name]: any) => name), rows }).then((out) => out === true, () => false)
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
        async merge(input: Merge) {
                const known = JSON.parse((await input.db({ type: 'query', text: _KNOWN }))[0]?.[0] ?? '[]')
                const [taken, stray]: string[][] = [[], []]
                for (const [key, entry] of await this.take()) {
                        const isIn = known.includes(key) || (await _absorbed(entry, input))
                        if (isIn) taken.push(key)
                        if (!isIn && _isStray(entry, input.was)) stray.push(key)
                }
                if (taken.length) {
                        await input.db({ type: 'meta', key: 'inbox', value: JSON.stringify(taken) })
                        await input.db({ type: 'save' })
                }
                await this.drop([...taken, ...stray])
                return taken.length
        },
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
