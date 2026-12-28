const _KNOWN = `select "value" from "_meta" where "key" = 'inbox'`

const _COLS = 'select "name" from pragma_table_info(?1)'

interface Merge {
        db: (op: any) => Promise<any>
        was: { page: string; names: string[] }
        now: { page: string; cols: Record<string, string> }
}

const _isStray = (entry: any, was: Merge['was']) => entry.page !== was.page || !entry.names.some((name: string) => was.names.includes(name))

// @NOTE 回答は公開した時の page 名と列名を持つ。公開中の page が持つ現在の名前へ変換し、削除された列の値だけを除く。ゴミ箱へ移して form だけが先に閉じた時は、page に残る公開 flag の列で変換する
const _renamed = (entry: any, { was, now }: Merge) => (now.page !== '' && (was.page === '' ? entry.names.some((name: string) => Object.hasOwn(now.cols, name)) : entry.page === was.page) ? { page: now.page, names: entry.names.map((name: string) => now.cols[name] ?? '') } : { page: entry.page, names: entry.names })

// @NOTE import 先の列が 1 つも無いときだけ null を返す。write の失敗は false で、回答を inbox に残して次回に再度 import する
const _absorbed = async (key: string, entry: any, input: Merge): Promise<boolean | null> => {
        const { page, names } = _renamed(entry, input)
        const cols: string[][] = await input.db({ type: 'query', text: _COLS, params: [page] })
        const kept = names.map((name: string, at: number) => [name, at]).filter(([name]: any) => cols.some(([col]) => col === name))
        const rows = entry.rows.map((row: any[]) => kept.map(([, at]: any) => row[at]))
        if (!kept.length) return null
        return input.db({ type: 'absorb', page, names: kept.map(([name]: any) => name), rows, sent: parseInt(key.split('/').pop()!, 36) || undefined }).then((out) => out === true, () => false)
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
                        const isIn = known.includes(key) || (await _absorbed(key, entry, input))
                        if (isIn) taken.push(key)
                        if (isIn === null && _isStray(entry, input.was)) stray.push(key)
                }
                if (taken.length) {
                        await input.db({ type: 'meta', key: 'inbox', value: JSON.stringify(taken) })
                        await input.db({ type: 'save' })
                }
                await this.drop([...taken, ...stray])
                return taken.length
        },
})
