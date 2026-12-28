import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as Y from 'yjs'
import { createBook } from 'ai-ax/server'
import { createDB, memStore } from 'ai-ax/server/db'
import { createUI } from 'ai-ax/server/ui'
import { TREE } from 'ai-ax/share'
import { worldOf } from '../sim.ts'
import { boxesOf, plain } from './utils/page.ts'
import type { Tree } from './utils/page.ts'

export const RULES: Record<string, string> = {
        alone: '1 人だけの操作は、undo すると操作の前に、redo すると操作の後に戻る',
        half: 'reject された操作は何も変更しない。undo は、他の client が何をした後でも reject されない',
        sound: '他の client が何をした後に undo しても、親の無い item (orphan)、空の section、1 つだけの縦並び、同じ item の重複ができない',
        kept: '他の client が削除していない item は、自分の undo で失われない。自分が追加した item も、他の client が移動していたら残る。他の client が削除した item は、自分の undo で復活しない',
        said: '他の client が書いた文字は、自分の undo の後も残る',
        mine: '自分が追加した item は、他の client が移動も書き換えもしていなければ、undo すると消える',
        again: 'undo してから redo すると、他の client の操作の後の layout に戻る',
        back: '他の client、自分の順に undo すると 2 人の操作の前に、自分、他の client の順に redo すると後に戻る',
}

const PARTS = 200

const REFS = { page: [], row: [], col: [], item: [], field: ['col'], label: 'text', fresh: { kind: 'field' }, copies: [] }

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite.wasm')))

const text = (word: string) => ({ kind: 'text', text: word })

const group = (...items: any[]) => ({ kind: 'group', items })

const PAGES: any[][][] = [
        [[group(text('one'), text('two')), text('three')], [text('four')]],
        [[text('one'), text('two'), text('three')], [group(text('four'), text('five'), text('six'))]],
        [[text('one')], [group(text('two'), text('three'))], [text('four'), text('five')]],
]

const sorted = (value: any): any => (value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, sorted(value[key])])) : value)

const same = (one: any, two: any) => plain(sorted(one)) === plain(sorted(two))

// @NOTE 現在の layout から、全ての種類の操作を、先頭と末尾と縦並びの中の item について列挙する。他の client の操作は、自分の操作の後の layout から作る
const deedsOf = (tree: Tree, word: string) => {
        const { all, heads, under } = boxesOf(tree)
        const items = all.filter(({ key }) => key.includes(':'))
        const [secs, groups, kids] = [heads.map(({ key }) => key), items.filter(({ item }) => item.kind === 'group').map(({ key }) => key), items.filter(({ key }) => key.split(':').length === 3).map(({ key }) => key)]
        const few = (list: string[]) => [...new Set([list[0], list.at(-1)].filter(Boolean))] as string[]
        const singles = items.filter(({ key, item }) => key.split(':').length === 2 && item.kind !== 'group').map(({ key }) => key)
        const ids = [...new Set([...few(singles), ...few(groups), ...few(kids)])]
        const tops = secs.flatMap((sec) => under(sec)).filter(({ item }) => item.kind !== 'group').map(({ key }) => key)
        return [
                ...[...few(secs), ...few(groups)].map((container) => ({ type: 'item.add', item: text(word), container })),
                ...ids.flatMap((id) => [{ type: 'item.copy', id }, { type: 'item.del', id }, { type: 'item.eject', id, before: secs[0] }, { type: 'item.patch', id, patch: { span: 4 } }, { type: 'item.place', id, container: secs.at(-1), start: 6, span: 6 }]),
                ...ids.flatMap((id) => [...few(secs), ...few(groups)].filter((it) => it !== id).map((container) => ({ type: 'item.move', id, container, before: '' }))),
                ...few(tops).flatMap((target) => ids.filter((id) => id !== target).map((id) => ({ type: 'item.wrap', id, target, side: 'top' }))),
                ...[...few(singles), ...few(kids)].map((id) => ({ type: 'item.patch', id, patch: { text: word } })),
                ...few(secs).flatMap((id) => [{ type: 'section.copy', id }, { type: 'section.del', id }, { type: 'section.patch', id, patch: { style: '3' } }, ...few(secs).filter((it) => it !== id).map((before) => ({ type: 'section.move', id, before }))]),
                { type: 'section.add', after: '', items: [text(word)] },
                { type: 'page.patch', patch: { hidden: true } },
                { type: 'page.move', before: 'q' },
        ]
}

const TYPES = [...new Set(deedsOf({ 'pages/p': {}, ...Object.fromEntries(['s1', 's2'].flatMap((id, pos) => [[`pages/p/sections/${id}`, { id, pos }], [`pages/p/sections/${id}/grid/e${pos}`, { id: `e${pos}`, pos, ...text('x') }]])) }, '').map(({ type }) => type)), 'undo', 'redo']

const createDesk = async (page: any[][]) => {
        const doc = new Y.Doc()
        const [map, base] = [doc.getMap<any>(TREE), createDB({ wasm, store: memStore(), doc })]
        const book = createBook({ db: base, grid: createUI({ doc }), refs: REFS })
        let turn = 0
        await base.run({ type: 'open' })
        for (const name of ['p', 'q']) await book.db({ type: 'page.add', page: name, names: ['a'], id: 'none' })
        for (const key of [...map.keys()].filter((it) => /^pages\/p\/sections\/[^/]+$/.test(it))) await book.grid({ type: 'section.del', page: 'p', id: key.split('/')[3] }, null, 0, 'none')
        for (const items of page) await book.grid({ type: 'section.add', page: 'p', items }, null, 0, 'none')
        return (id: string) => ({
                dump: async (): Promise<Tree> => Object.fromEntries([...map.entries()].filter(([key]) => key.startsWith('pages/')).map(([key, item]) => [key, JSON.parse(JSON.stringify({ ...item, seq: undefined, open: undefined }))])),
                ...Object.fromEntries(TYPES.map((type) => [type, (input: any) => (turn++, type === 'undo' || type === 'redo' ? book.db({ type, id }) : book.grid({ type, page: 'p', ...input }, null, turn, id))])),
        })
}

const keysOf = (tree: Tree) => new Map(boxesOf(tree).all.map(({ key }) => [key.split(':').at(-1)!, key]))

const leavesOf = (tree: Tree) => new Map(boxesOf(tree).all.filter(({ key, item }) => key.includes(':') && item.kind !== 'group').map(({ key, item }) => [key.split(':').at(-1)!, item.text as string]))

const flawsOf = (tree: Tree) => {
        const { all, heads, under } = boxesOf(tree)
        const keys = all.map(({ key }) => key)
        return [
                ...keys.filter((key) => key.includes(':') && !keys.includes(key.slice(0, key.lastIndexOf(':')))).map((key) => ['no parent', key]),
                ...heads.filter(({ key }) => under(key).length === 0).map(({ key }) => ['empty', key]),
                ...all.filter(({ key, item }) => item.kind === 'group' && under(key).length < 2).map(({ key }) => ['lone', key]),
                ...[...new Set(keys.map((key) => key.split(':').at(-1)))].filter((id) => keys.filter((key) => key.split(':').at(-1) === id).length > 1).map((id) => ['twice', id]),
        ]
}

export const { world, start } = worldOf(RULES)

export const sim = ({ title }: { title: string }) => {
        let [region, seat]: [any, (id: string) => any] = [null, () => null]
        const t = start(title, { person: (who) => seat(who) })
        const check = (axis: string, isKept: boolean, seen: () => any) => t.check(axis, isKept, undefined, isKept || seen())
        const seated = async (page: any[][]) => {
                seat = await createDesk(page)
                const [me, you] = [t.node('me', 'person'), t.node('you', 'person')]
                for (const node of [me, you]) await node.boot()
                return { me, you }
        }
        const fed = (node: any, { type, ...input }: any) => node.feed({ form: type, input })
        const played = async (page: any[][], mineAt: number, otherAt: number): Promise<boolean> => {
                const { me, you } = await seated(page)
                const zero: Tree = await me.dump()
                const mine = deedsOf(zero, 'mine')[mineAt]
                if (!mine) return false
                const isDone = !(await fed(me, mine)).error
                const one: Tree = await me.dump()
                const other = deedsOf(one, 'other')[otherAt]
                const isMoved = isDone && !same(zero, one)
                if (!isDone) check('half', same(zero, one), () => [mine, one])
                if (!isMoved || !other) return !!other && isMoved
                if (otherAt === 0) for (const [type, want] of [['undo', zero], ['redo', one]] as const) check('alone', !(await fed(me, { type })).error && same(await me.dump(), want), () => [mine, type])
                const isOther = !(await fed(you, other)).error
                const two: Tree = await me.dump()
                if (!isOther || same(one, two)) return true
                const told = [mine, other]
                const { error } = await fed(me, { type: 'undo' })
                const three: Tree = await me.dump()
                check('half', !error, () => [told, error])
                if (error) return true
                const [was, now, far, back] = [zero, one, two, three].map(leavesOf)
                check('sound', flawsOf(three).length === 0, () => [told, flawsOf(three)])
                const [from, to] = [one, two].map(keysOf)
                const lost = [...far.keys()].filter((id) => (was.has(id) || !now.has(id) || from.get(id) !== to.get(id)) && !back.has(id))
                const risen = [...now.keys()].filter((id) => !far.has(id) && back.has(id))
                check('kept', lost.length === 0 && risen.length === 0, () => [told, 'lost', lost, 'risen', risen])
                const said = [...far].filter(([id, word]) => word.includes('other') && !String(back.get(id) ?? '').includes('other')).map(([id]) => id)
                check('said', said.length === 0, () => [told, said, [...back]])
                const left = [...now.keys()].filter((id) => !was.has(id) && far.get(id) === now.get(id) && from.get(id) === to.get(id) && back.has(id))
                check('mine', left.length === 0, () => [told, left])
                const stuck = (await fed(me, { type: 'redo' })).error
                const four: Tree = await me.dump()
                check('again', same(four, two), () => [told, stuck])
                const again = await seated(page)
                for (const [node, deed] of [[again.me, mine], [again.you, other]]) await fed(node, deed)
                for (const [who, type, want] of [['you', 'undo', one], ['me', 'undo', zero], ['me', 'redo', one], ['you', 'redo', two]] as const) {
                        const { error } = await fed(again[who], { type })
                        check('back', !error && same(await again.me.dump(), want), () => [told, who, type, error])
                }
                return true
        }
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: 'calm', event: 'small', text: 'plain' }
                        for (let mine = seed % PARTS; mine < PARTS; mine += PARTS) for (const page of PAGES) for (let other = 0; await played(page, mine, other); ) other++
                },
                done: () => t.done(region),
        }
}
