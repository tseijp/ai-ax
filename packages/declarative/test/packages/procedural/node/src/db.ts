import * as Y from 'yjs'

const TABLES = `select "name", "sql" from "sqlite_master" where "type" = 'table' order by "name"`

const SMALL = 200

const KIND = { vm: 'db', store: 'main', load: { form: 'open', input: {} }, flush: { form: 'save', input: {} }, skip: ['verify'], boot: 2, save: 1, feed: 0, pure: true }

type Run = (op: any) => Promise<any>

type Hash = (value: any) => string

const _slots = (value: any, found: string[] = []): string[] => {
        if (Array.isArray(value)) return (value.forEach((item) => _slots(item, found)), found)
        if (!value || typeof value !== 'object') return found
        if (typeof value.$ === 'string') found.push(value.$)
        Object.keys(value).forEach((key) => _slots(value[key], found))
        return found
}

const _query = (run: Run, text: string): Promise<any[][]> => run({ type: 'query', text, params: [], names: {} })

const _rows = (rows: any[][], hash: Hash) => (rows.length > SMALL ? { count: rows.length, sum: hash(rows) } : Object.fromEntries(rows.map((row) => [JSON.stringify(row.slice(0, 5)).slice(0, 80), hash(row)])))

const _suffix = (name: string) => name.match(/['*?]$/)?.[0] ?? ''

export const tables = async (run: Run, hash: Hash) => {
        const found: Record<string, any> = {}
        for (const [name, sql] of await _query(run, TABLES)) found[name] = { sql: hash(sql), rows: _rows(await _query(run, `select * from "${String(name).replace(/"/g, '""')}"`), hash) }
        return found
}

export const checked = async (run: Run) => {
        const rows: any[][] = await run({ type: 'verify' })
        if (rows[0]?.[0] !== 'ok') throw new Error(`integrity: ${JSON.stringify(rows).slice(0, 200)}`)
        return 'ok'
}

export const databaseOf = (test: (given: any) => any, product: any, given: any = {}) => {
        const world = test({ kinds: { do: KIND }, bulk: [4, 400, 3000], ...given })
        const forms = () => Object.keys(product.listing()).map((name) => ({ name, fields: Object.fromEntries([...new Set(_slots(product.listing()[name]))].map((field) => [field, ''])), words: [] }))
        const sim = (options: { title?: string; from?: string } = {}) => {
                const nodes = new Map<string, any>()
                let serial = 0
                const sign = (bytes: Uint8Array) => t.hash(Array.from(bytes.subarray(0, 4096)).join(',') + bytes.length)
                const op = ({ form, input }: any) => ({ type: form, ...input })
                const boot = (id: string, name: string) => {
                        const doc = new Y.Doc()
                        doc.clientID = ++serial
                        const db = product.createDB({ wasm: product.wasm, store: product.r2Store(t.bucket(`main${_suffix(name)}`, id), 'room'), doc })
                        return { forms, compile: (payload: any) => sign(db.compile(op(payload))), apply: (payload: any) => db.run(op(payload)), dump: () => tables(db.run, t.hash), verify: () => checked(db.run), explain: (payload: any) => db.explain(db.compile(op(payload))) }
                }
                const send = ([verb, id, ...args]: any[]) => {
                        if (verb === 'boot') return void nodes.set(id, boot(id, args[1]))
                        if (verb === 'kill') return void nodes.delete(id)
                        return nodes.get(id)?.[args[1]]?.(args[2]) ?? null
                }
                const t = world.start({ send, from: '../sim.ts', ...options })
                t.tame()
                return t
        }
        return { world, sim }
}
