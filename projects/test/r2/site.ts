import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as Y from 'yjs'
import { createBook } from 'ai-ax/server'
import { createDB, memStore } from 'ai-ax/server/db'
import { r2Assets, r2Site } from 'ai-ax/server/r2'
import { createUI } from 'ai-ax/server/ui'
import { HIDDEN, TREE } from 'ai-ax/share'
import { worldOf } from '../sim.ts'

export const RULES: Record<string, string> = {
        shut: '公開した page は、rename しても公開されたままで、削除するかゴミ箱へ移すと非公開になる。ゴミ箱から戻しても、再度公開するまで非公開のまま。操作していない page は非公開にならない',
        clean: '非公開になった page の文字は、公開側のどこにも残らない。ゴミ箱にある page は、公開しても表示されない',
        image: '画像は、公開中の page で使っているものだけを返す',
        fault: 'storage の何回目の呼び出しが失敗しても、次の同期で、非公開にすべき page が非公開になり、公開側に orphan が残らない',
        race: '同期の途中で published object が全て削除されたら、published object を再生成しない',
}

const PARTS = 100

const HOME = `u/${HIDDEN}/s`

const REFS = { page: [], row: [], col: [], item: [], field: ['col'], label: 'text', fresh: { kind: 'field' }, copies: ['links/'] }

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite.wasm')))

const plain = JSON.stringify

interface Page {
        name: string
        mark: string
        isGone: boolean
}

// @NOTE node は公開できる 1 つの file。page ごとに異なる文字列 (mark) を置き、rename した後もどの page かを文字列で識別する
const createFile = async (store: any) => {
        const doc = new Y.Doc()
        const [tree, base, site] = [doc.getMap<any>(TREE), createDB({ wasm, store: memStore(), doc }), r2Site(store.bucket, 's')]
        const book = createBook({ db: base, grid: createUI({ doc }), refs: REFS })
        const assets = r2Assets(store.bucket, HOME)
        const images: Record<string, string> = {}
        let [turn, count] = [0, 0]
        const pictured = async (mark: string) => (images[mark] = await assets.put(new TextEncoder().encode(mark), 'image/png'))
        const pages = (): Page[] => [...tree.entries()].filter(([key, item]) => key === `pages/${item.id}`).map(([key, item]) => ({ name: item.id, mark: [...tree.entries()].find(([on, it]) => on.startsWith(`${key}/`) && it.kind === 'text')?.[1].text ?? '', isGone: !!item.trashed }))
        const named = (own: string) => pages().find(({ mark }) => mark === own)?.name ?? ''
        const first = () => named('m1')
        const db = (op: any) => book.db({ ...op, id: 'me' }, null, turn)
        const grid = (op: any) => book.grid(op, null, turn, 'me')
        const add = async (name: string) => {
                const page = await db({ type: 'page.add', page: name, names: ['x'] })
                const mark = `m${++count}`
                await grid({ type: 'section.add', page, items: [{ kind: 'text', text: mark }, { kind: 'image', src: await pictured(mark) }] })
        }
        const marked = (links: string | null) => {
                if (!links) return
                for (const key of [...tree.keys()].filter((it) => it.startsWith('links/'))) tree.delete(key)
                Object.entries(JSON.parse(links)).forEach(([key, value]) => tree.set(key, value))
        }
        const DEEDS: Record<string, () => Promise<any>> = {
                trash: () => grid({ type: 'page.patch', page: first(), patch: { trashed: true } }),
                back: () => grid({ type: 'page.patch', page: first(), patch: { trashed: null } }),
                other: () => grid({ type: 'page.patch', page: named('m2'), patch: { trashed: true } }),
                rename: () => db({ type: 'page.name', page: first(), name: first() === 'c' ? 'a' : 'c' }),
                del: () => db({ type: 'page.del', page: first() }),
                add: () => add('a'),
                async copy() {
                        const page = await db({ type: 'page.copy', page: first(), name: 'd' })
                        for (const [key, item] of [...tree.entries()].filter(([on]) => on.startsWith(`pages/${page}/`))) {
                                const id = key.split('/').filter((_: string, at: number) => at === 3 || at === 5).join(':')
                                if (item.kind === 'text') await grid({ type: 'item.patch', page, id, patch: { text: `m${count + 1}` } })
                                if (item.kind === 'image') await grid({ type: 'item.patch', page, id, patch: { src: await pictured(`m${count + 1}`) } })
                        }
                        count++
                },
                undo: () => db({ type: 'undo' }),
                redo: () => db({ type: 'redo' }),
                publish: () => site.open({ home: HOME, doc, sheets: Object.fromEntries(pages().map(({ name, mark }) => [name, [JSON.stringify({ [`rows/${name}/1`]: { x: `row of ${mark}` } })]])) }).then(marked),
        }
        await base.run({ type: 'open' })
        for (const name of ['a', 'b']) await add(name)
        await base.run({ type: 'forget' })
        return {
                ...Object.fromEntries(Object.keys(DEEDS).map((name) => [name, () => (turn++, DEEDS[name]())])),
                // @NOTE 公開 flag が保存される前に room が crash した状態にする
                lose: async () => void [...tree.keys()].filter((it) => it.startsWith('links/')).forEach((key) => tree.delete(key)),
                look: () => site.look(doc).then(({ isOpen, links }) => (marked(links), isOpen)),
                fail: ({ kind = '', nth = 1 }: any) => store.fail(kind, nth),
                held: () => store.held(),
                free: () => store.free(),
                close: () => site.close(),
                async dump() {
                        const sent = await site.serve('', new Headers())
                        const all: Record<string, any> = Object.assign({}, ...((await sent.json()) ?? []))
                        const kept = store.keys().filter((key: string) => key.startsWith('.pub/s/'))
                        const texts = await Promise.all(kept.map(async (key: string) => (await store.bucket.get(key)).text()))
                        const shown = await Promise.all(Object.entries(images).map(async ([mark, id]) => [mark, (await site.serve(id, new Headers())).status] as const))
                        return {
                                pages: pages(),
                                open: sent.status === 200 ? Object.keys(all).filter((key) => /^pages\/[^/]+$/.test(key)).map((key) => key.slice(6)) : null,
                                rows: Object.values(all).flatMap(({ x }) => (x ? [x.slice(7)] : [])),
                                kept: kept.length,
                                marks: [...new Set(texts.flatMap((text) => text.match(/\bm\d+\b/g) ?? []))],
                                images: shown.filter(([, status]) => status === 200).map(([mark]) => mark),
                        }
                },
        }
}

const TYPES = ['trash', 'other', 'back', 'rename', 'del', 'add', 'copy', 'undo', 'redo', 'publish']

const DEPTH = 4

const CASES = Array.from({ length: TYPES.length ** DEPTH }, (_, at) => Array.from({ length: DEPTH }, (_, nth) => TYPES[Math.floor(at / TYPES.length ** nth) % TYPES.length]))

const WAYS = ['trash', 'del'].flatMap((form) => [1, 2, 3, 4, 5, 6, 7].flatMap((nth) => ['call', 'done', 'hold'].map((kind) => ({ form, nth, kind }))))

export const { world, start } = worldOf(RULES)

export const sim = ({ title }: { title: string }) => {
        let [region, made]: [any, number] = [null, 0]
        const t = start(title, { file: () => createFile(t.store(`site${++made}`)) })
        const check = (axis: string, isKept: boolean, seen: any) => t.check(axis, isKept, undefined, seen)
        const booted = async () => {
                const file = t.node('file', 'file')
                await file.boot()
                await file.feed({ form: 'publish', input: {} })
                return file
        }
        // @NOTE 期待値は tree の flag を使わず、page に置いた文字列だけから求める。1 度でも非公開になった page は、次の公開まで非公開
        const played = async (forms: string[], isLost: boolean) => {
                const file = await booted()
                const openOf = (pages: Page[]) => new Map(pages.filter(({ isGone }) => !isGone).map(({ mark, name }) => [mark || name, name]))
                let want = openOf((await file.dump()).pages)
                // @NOTE crash した room は、open 時に必ず 1 度同期してから操作を受け付ける
                for (const form of isLost ? ['lose', 'look'] : []) await file.feed({ form, input: {} })
                for (const form of forms) {
                        const isDone = (await file.feed({ form, input: {} })).error === ''
                        await file.feed({ form: 'look', input: {} })
                        const { pages, open, rows, marks, images, kept } = await file.dump()
                        const live = openOf(pages)
                        want = form === 'publish' && isDone ? live : new Map([...want].filter(([mark]) => live.has(mark)))
                        const own = [...want.keys()].filter((mark) => /^m\d+$/.test(mark)).sort()
                        check('shut', plain([...(open ?? [])].sort()) === plain([...want.values()].sort()), [form, open, [...want]])
                        check('clean', [rows.filter((mark: string) => mark), marks].every((it) => plain([...it].sort()) === plain(own)) && kept === 2, [form, rows, marks, own, kept])
                        check('image', plain([...images].sort()) === plain(own), [form, images, own])
                }
                await file.kill()
        }
        const broken = async ({ form, nth, kind }: (typeof WAYS)[number]) => {
                const file = await booted()
                await file.feed({ form, input: {} })
                await file.feed({ form: 'fail', input: { kind, nth } })
                const going = file.feed({ form: 'look', input: {} })
                const isHeld = kind === 'hold' && (await Promise.race([file.feed({ form: 'held', input: {} }).then(({ ok }: any) => ok === true), going.then(() => false)]))
                await file.feed({ form: 'fail', input: {} })
                if (isHeld) await file.feed({ form: 'close', input: {} })
                if (isHeld) await file.feed({ form: 'free', input: {} })
                await going
                if (isHeld) check('race', (await file.dump()).kept === 0, [form, nth])
                await file.feed({ form: 'look', input: {} })
                const { open, marks, kept } = await file.dump()
                if (!isHeld) check('fault', plain(open) === plain(['b']) && plain(marks) === plain(['m2']) && kept === 2, [form, nth, kind, open, marks, kept])
                await file.kill()
        }
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: 'calm', event: 'small', text: 'plain' }
                        for (const forms of CASES.filter((_, at) => at % PARTS === seed % PARTS)) await played(forms, seed % 2 > 0)
                        for (const way of WAYS.filter((_, at) => at % PARTS === seed % PARTS)) await broken(way)
                },
                done: () => t.done(region),
        }
}
