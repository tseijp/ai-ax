import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as Y from 'yjs'
import { createDB, memStore } from 'ai-ax/server/db'
import { worldOf } from '../sim.ts'

export const RULES: Record<string, string> = {
        ways: '同じ値は、どの write 経路で入力しても同じ内容で保存される',
        still: '保存した値を再度 write しても変わらない',
        typed: '空でない文字列は、保存しても空にならない',
        alone: '他の client が変更していなければ、自分の値がそのまま保存される',
        other: '文を merge する種類の列で、自分が変更していなければ、他の client の値がそのまま残る',
}

const PARTS = 100

const KINDS = ['text', 'number', 'check', 'select', 'radio', 'multi', 'date', 'datetime', 'time', 'link', 'image', 'table']

const MIXED = ['text', 'multi', 'table']

const WORDS = ['', ' ', '[]', 'a', ' a ', 'a,b', 'a、b', 'a\nb', '["a"]', '["a","b"]', '["b","c"]', '["a","a"]', '["a', '[1]', '[""]', '{}', '"', '\\', '\u0000', 'a\u0000b', '=1+1', "'; --", '👨‍👩‍👧', 'e\u0301', 'null', 'x'.repeat(200)]

const FIGURES = ['0', '1', '-1', '1.50', '007', '1,234', '１２', '1e3', '.5', '1.', '10%', '¥1,000', 'true', 'false', 'はい']

const TIMES = ['2026-01-02', '2026/1/2', '2026-13-40', '1/2', '1月2日', '2026-01-02T03:04', '2026-01-02 3:04', '2026-01-02T03:04:05Z', '3:04', '03:04:05', '25:00', '午後3時', 'https://a.b/c', 'a.b/c']

const VALUES = [...WORDS, ...FIGURES, ...TIMES]

const CASES = KINDS.flatMap((kind) => VALUES.map((value) => [kind, value] as const))

const NOW = '2026-01-02T03:04Z'

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite.wasm')))

const plain = JSON.stringify

const isBlank = (kind: string, value: string) => value.replace(/\0/g, '').trim() === '' || (kind === 'multi' && /^\[(""|)\]$/.test(value))

// @NOTE node は 1 つの database。form は値の write 経路で、response が保存された値
const createBook = async () => {
        const db: any = createDB({ wasm, store: memStore(), doc: new Y.Doc() })
        const run = (op: any) => db.run({ page: 'p', now: NOW, ...op })
        await run({ type: 'open' })
        await run({ type: 'import', names: ['k'], rows: [['k']] })
        for (const kind of KINDS) await run({ type: 'col.add', col: kind, styles: { kind, options: 'a\nb' } })
        const read = async (col: string, row = 1) => (await run({ type: 'query', text: `select "${col}" from p where _id = ${row}` }))[0]?.[0] ?? null
        const cell = (col: string, text: string | null, was?: string) => run({ type: 'cell', row: 1, col, text, ...(was === undefined ? {} : { was: { text: was } }) })
        const fresh = async (col: string, op: any) => {
                await run(op)
                const [[row]] = await run({ type: 'query', text: 'select max(_id) from p' })
                const made = await read(col, row)
                await run({ type: 'row.del', row })
                return made
        }
        const ways: Record<string, (col: string, text: string) => Promise<any>> = {
                cell: (col, text) => cell(col, null).then(() => cell(col, text)).then(() => read(col)),
                shared: (col, text) => cell(col, null).then(() => cell(col, text, '')).then(() => read(col)),
                cells: (col, text) => cell(col, null).then(() => run({ type: 'cells', row: 1, cols: [col], rows: [[text]] })).then(() => read(col)),
                row: (col, text) => fresh(col, { type: 'row.add', cells: { [col]: text } }),
                import: (col, text) => fresh(col, { type: 'import', names: [col], rows: [[text]] }),
        }
        const both = ({ col, base, mine, next }: any) => cell(col, null).then(() => cell(col, next)).then(() => cell(col, mine, base)).then(() => read(col))
        return { both, ...Object.fromEntries(Object.entries(ways).map(([name, write]) => [name, ({ col, text }: any) => write(col, text)])) }
}

const WAYS = ['cell', 'shared', 'cells', 'row', 'import']

export const { world, start } = worldOf(RULES)

export const sim = ({ title }: { title: string }) => {
        const t = start(title, { database: createBook })
        const check = (axis: string, isKept: boolean, seen: () => any) => t.check(axis, isKept, undefined, isKept || seen())
        const book = t.node('book', 'database')
        const put = async (form: string, input: object) => (await book.feed({ form, input })).ok
        let region: any = null
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: 'calm', event: 'small', text: 'plain' }
                        await book.boot()
                        for (const [col, value] of CASES.filter((_, at) => at % PARTS === seed % PARTS)) {
                                const made: Record<string, any> = {}
                                for (const name of WAYS) made[name] = await put(name, { col, text: value })
                                const kept = made.cell
                                check('ways', new Set(Object.values(made).map((it) => plain(it))).size === 1, () => made)
                                check('typed', kept !== null || isBlank(col, value), () => made)
                                if (kept !== null) check('still', plain(await put('cell', { col, text: String(kept) })) === plain(kept), () => kept)
                                for (const next of VALUES) {
                                        const [mine, held] = [await put('both', { col, base: next, mine: value, next }), await put('cell', { col, text: next })]
                                        if (value !== next) check('alone', plain(mine) === plain(kept), () => [mine, kept])
                                        const theirs = MIXED.includes(col) ? await put('both', { col, base: value, mine: value, next }) : held
                                        if (MIXED.includes(col)) check('other', plain(theirs) === plain(held), () => [theirs, held])
                                }
                        }
                },
                done: () => t.done(region),
        }
}
