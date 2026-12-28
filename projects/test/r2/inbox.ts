import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as Y from 'yjs'
import { createDB, r2Form, r2Store } from 'ai-ax/server/db'
import { TREE } from 'ai-ax/share'
import { worldOf } from '../sim.ts'

export const RULES: Record<string, string> = {
        once: '受信した回答は、storage の何回目の呼び出しが失敗しても、再度 import すると 1 回だけ入る',
        saved: 'import した回答は、reopen しても 1 回だけ入っている',
        clean: 'import した回答と、import 先の無い回答は、inbox に残らない',
        own: 'import が失敗しても、既存の行は変わらない',
        shut: 'page がごみ箱にある form は閉じて公開もできず、それ以外の form は閉じない。form だけが先に閉じても、受信済みの回答は現在の列に入る',
}

const PARTS = 100

const NOW = Date.parse('2026-01-02T03:04:05Z')

const SENT = ['one', 'two', 'three']

const OPEN = ['open', 'renamed', 'moved', 'less']

const COLS = [['a', 'text'], ['b', 'text']]

const AGAIN = ['open', 'trashed']

const plain = JSON.stringify

const sorted = (list: string[]) => [...list].sort()

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite.wasm')))

const named = (doc: Y.Doc, form: any) => void doc.getMap(TREE).set('pages/p', { id: 'p', form })

const STATES: Record<string, (world: any) => Promise<any>> = {
        open: async () => {},
        closed: ({ form, doc }) => form.close().then(() => named(doc, undefined)),
        renamed: ({ run, doc }) => run({ type: 'col.name', page: 'p', col: 'a', name: 'z' }).then(() => named(doc, { a: 'z', b: 'b' })),
        moved: ({ run, doc, form }) => run({ type: 'page.name', page: 'p', name: 'q' }).then(() => (doc.getMap(TREE).delete('pages/p'), doc.getMap(TREE).set('pages/q', { id: 'q', form: { a: 'a', b: 'b' } }))),
        less: ({ run, doc }) => run({ type: 'col.del', page: 'p', col: 'b' }).then(() => named(doc, { a: 'a' })),
        gone: ({ run, form, doc }) => form.close().then(() => run({ type: 'page.del', page: 'p' })).then(() => doc.getMap(TREE).delete('pages/p')),
        shut: ({ run, form, doc }) => form.close().then(() => run({ type: 'col.name', page: 'p', col: 'a', name: 'z' })).then(() => named(doc, { a: 'z', b: 'b' })),
        short: ({ run, form, doc }) => form.close().then(() => run({ type: 'col.del', page: 'p', col: 'b' })).then(() => named(doc, { a: 'a' })),
        trashed: async ({ doc }) => void doc.getMap(TREE).set('pages/p', { id: 'p', form: { a: 'a', b: 'b' }, trashed: true }),
}

// @NOTE node は回答を受信した 1 つの room。名前がその room の状態で、merge の入力は storage (framework の store) の何回目の呼び出しを失敗させるか
const createRoom = async (state: string, store: any) => {
        const home = 'u/.ax/s'
        const form = r2Form(store.bucket, 'pub/s')
        const world: any = { form, doc: null, db: null }
        let [isFull, calls] = [false, 0]
        const run = (op: any) => (isFull && op.type === 'absorb' ? Promise.reject(new Error('database or disk is full')) : world.db.run(op))
        const boot = async () => {
                world.doc = new Y.Doc()
                world.db = createDB({ wasm, store: r2Store(store.bucket, home), doc: world.doc })
                await world.db.run({ type: 'open' })
        }
        const merge = () => form.merge({ db: run, home, doc: world.doc }).then(() => true, () => false)
        const read = async (): Promise<string[]> => {
                const [[page] = ['']] = await run({ type: 'query', text: `select "name" from sqlite_master where "type" = 'table' and "name" in ('p', 'q')` })
                if (!page) return []
                const [[first]] = await run({ type: 'query', text: 'select "name" from pragma_table_info(?1) where "name" in (\'a\', \'z\')', params: [page] })
                return (await run({ type: 'query', text: `select "${first}" from "${page}" order by "_id"` })).map(([text]: string[]) => text)
        }
        const left = () => store.keys().filter((key) => key.includes('/in/')).length
        await boot()
        await run({ type: 'import', page: 'p', names: ['a', 'b'], rows: [['own', '']] })
        named(world.doc, null)
        for (const col of ['a', 'b']) world.doc.getMap(TREE).set(`pages/p/${col}`, { col })
        named(world.doc, await form.open({ page: 'p', cols: COLS, home, doc: world.doc }))
        for (const text of SENT) await form.send(new Response(plain({ page: 'p', names: ['a', 'b'], rows: [[text, 'b']] })).body)
        await STATES[state]({ ...world, run })
        await run({ type: 'save' })
        const tree = Object.fromEntries(world.doc.getMap(TREE).entries())
        return {
                async merge({ left = 0, isAfter = false, isFull: isLost = false }: any) {
                        isFull = isLost
                        store.fail(left ? (isAfter ? 'done' : 'call') : '', left)
                        const isDone = await merge()
                        calls = store.calls()
                        store.fail('')
                        isFull = false
                        return isDone || Promise.reject(new Error('merge failed'))
                },
                nap: () => boot().then(() => Object.entries(tree).forEach(([key, value]) => world.doc.getMap(TREE).set(key, value))),
                look: () => form.look(world.doc).then(({ isOpen }) => isOpen),
                open: () => form.open({ page: 'p', cols: COLS, home, doc: world.doc }),
                dump: async () => ({ rows: await read(), left: left(), calls, isShown: store.keys().includes('pub/s') }),
        }
}

const CASES = Object.keys(STATES).flatMap((state) => ['kept', 'woken'].flatMap((life) => ['before', 'after', 'full'].map((kind) => [state, life, kind] as const)))

export const { world, start } = worldOf(RULES)

export const sim = ({ title }: { title: string }) => {
        let [region, made]: [any, number] = [null, 0]
        const t = start(title, { room: (state) => createRoom(state, t.store(`room${++made}`)) })
        const check = (axis: string, isKept: boolean, seen: any) => t.check(axis, isKept, undefined, seen)
        const played = async (state: string, life: string, kind: string, left: number) => {
                const room = t.node(state, 'room')
                const want = state === 'gone' ? [] : sorted(['own', ...SENT])
                await room.boot()
                const isOpen = (await room.feed({ form: 'look', input: {} })).ok
                check('shut', isOpen === OPEN.includes(state) && (await room.dump()).isShown === isOpen, [state, isOpen])
                if (AGAIN.includes(state)) check('shut', ((await room.feed({ form: 'open', input: {} })).error === '') === isOpen && (await room.dump()).isShown === isOpen, state)
                await room.feed({ form: 'merge', input: kind === 'full' ? { isFull: true } : { left, isAfter: kind === 'after' } })
                const { calls } = await room.dump()
                if (life === 'woken') await room.nap(1)
                check('own', state === 'gone' || (await room.dump()).rows.includes('own'), state)
                for (let nth = 0; nth < 2; nth++) await room.feed({ form: 'merge', input: {} })
                const now = await room.dump()
                check('once', plain(sorted(now.rows)) === plain(want), [now.rows, want])
                check('clean', now.left === 0, now.left)
                await room.nap(1)
                const back = sorted((await room.dump()).rows)
                check('saved', plain(back) === plain(want), [back, want])
                await room.kill()
                return kind === 'full' ? 0 : calls
        }
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: 'calm', event: 'small', text: 'plain' }
                        for (const [state, life, kind] of CASES.filter((_, at) => at % PARTS === seed % PARTS)) for (let left = 1; (await played(state, life, kind, left)) >= left; ) left++
                },
                done: () => t.done(region),
        }
}
