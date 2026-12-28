import * as Y from 'yjs'
import { createUI } from 'ai-ax/server/ui'
import { TREE } from 'ai-ax/share'
import { worldOf } from '../../sim.ts'

export type Tree = Record<string, any>

interface Leaf {
        key: string
        text: string
}

export const RULES: Record<string, string> = {
        leaf: 'item は、移動しても増減せず、削除と複製では指定した分だけ増減する',
        order: 'item は、指定した位置に入る',
        tidy: '並び順の番号は 0 からの連番で、空の section と 1 つだけの縦並びは残らない',
        lane: 'section の item は 12 列の 1 段に収まる',
        reply: 'response の id の item が存在する',
        half: 'reject された操作は何も変更しない',
        taken: '画面の drag and drop と、端の resize は reject されない',
        told: 'drop した item と resize した item は、drop guide と同じ位置と幅になる',
        still: 'ほとんど動かさずに drop した item は、位置も幅も変わらない',
        idle: '幅を指定しない移動で見た目が変わらなければ、何も write しない',
}

const PARTS = 100

export const TRACKS = 12

const PATH = /^pages\/p\/sections\/([^/]+)(?:\/grid\/([^/]+)(?:\/items\/([^/]+))?)?$/

export const FRESH = { kind: 'text', text: 'new' }

const LANES: Record<string, (at: number, count: number) => object> = {
        bare: () => ({}),
        flow: () => ({ span: 3 }),
        gap: (at) => ({ span: 2, start: 1 + at * 4 }),
        full: (_, count) => ({ span: Math.floor(TRACKS / count) }),
}

export const plain = (value: any) => JSON.stringify(value)

const sorted = (all: string[]) => plain([...all].sort())

const lines = (most: number): number[][] => (most === 0 ? [] : [[1], [2], [3], ...lines(most - 1).flatMap((it) => [1, 2, 3].map((size) => [...it, size]))])

const unique = (all: number[][]) => [...new Map(all.map((it) => [plain(it), it])).values()]

const PAGES = [...unique(lines(3)).map((it) => [it]), ...unique(lines(2)).flatMap((one) => unique(lines(2)).map((two) => [one, two]))]

const drawn = (page: number[][], lane: string): Tree => {
        const tree: Tree = { 'pages/p': { id: 'p', name: 'p', pos: 0 } }
        const next = () => `e${Object.keys(tree).length}`
        page.forEach((sizes, at) => {
                const head = `pages/p/sections/s${at + 1}`
                tree[head] = { id: `s${at + 1}`, kind: 'grid', pos: at }
                sizes.forEach((size, pos) => {
                        const id = next()
                        tree[`${head}/grid/${id}`] = { id, pos, ...(size === 1 ? { kind: 'text', text: id } : { kind: 'group' }), ...LANES[lane](pos, sizes.length) }
                        for (let kid = 0; size > 1 && kid < size; kid++) {
                                const own = next()
                                tree[`${head}/grid/${id}/items/${own}`] = { id: own, kind: 'text', text: own, pos: kid }
                        }
                })
        })
        return tree
}

export const boxesOf = (tree: Tree) => {
        const all = Object.entries(tree).flatMap(([path, item]) => (PATH.test(path) ? [{ key: PATH.exec(path)!.slice(1).filter(Boolean).join(':'), item }] : []))
        const under = (box: string) => all.filter(({ key }) => key.slice(0, key.lastIndexOf(':')) === box && key.includes(':')).sort((a, b) => a.item.pos - b.item.pos)
        const heads = all.filter(({ key }) => !key.includes(':')).sort((a, b) => a.item.pos - b.item.pos)
        return { all, heads, under }
}

const leavesOf = (tree: Tree): Leaf[] => {
        const { heads, under } = boxesOf(tree)
        return heads.flatMap(({ key }) => under(key)).flatMap(({ key, item }) => (item.kind === 'group' ? under(key) : [{ key, item }])).map(({ key, item }) => ({ key, text: item.text }))
}

export const placesOf = (items: any[]): [start: number, span: number][] => {
        let edge = 0
        return items.map(({ span: wide, start = 0 }) => {
                const span = wide ?? Math.floor(TRACKS / items.length)
                const at = edge + span > TRACKS ? TRACKS : Math.max(edge, Math.min(start, TRACKS - span))
                edge = at + span
                return [at, span]
        })
}

const wantedOf = (all: Leaf[], { type, id = '', before = '', container = '', target = '', side = '' }: any) => {
        const isIn = (box: string) => ({ key }: Leaf) => key === box || key.startsWith(`${box}:`)
        const [mine, rest] = [all.filter(isIn(id)), all.filter((it) => !isIn(id)(it))]
        const put = (at: number) => (at < 0 ? null : [...rest.slice(0, at), ...mine, ...rest.slice(at)].map(({ text }) => text))
        const [head, tail] = [(box: string) => rest.findIndex(isIn(box)), (box: string) => rest.findLastIndex(isIn(box)) + 1]
        if (before && before === id) return all.map(({ text }) => text)
        if (type.endsWith('.del')) return rest.map(({ text }) => text)
        if (type === 'item.wrap') return put(side === 'top' ? head(target) : tail(target))
        if (type === 'item.move') return put(before ? head(before) : tail(container) || -1)
        return ['item.eject', 'section.move'].includes(type) ? put(before ? head(before) : rest.length) : null
}

const SHIFTS = ['item.move', 'item.eject', 'section.move']

const lookOf = (tree: Tree) => {
        const { heads, under } = boxesOf(tree)
        const own = ({ key, item }: any): any => (item.kind === 'group' ? under(key).map(own) : item.text)
        return plain(heads.map(({ key }) => [under(key).map(own), placesOf(under(key).map(({ item }) => item))]))
}

const heldOf = (tree: Tree) => sorted(Object.entries(tree).map(plain))

const CASES = PAGES.flatMap((page) => Object.keys(LANES).map((lane) => [page, lane] as const))

const TYPES = ['item.add', 'item.copy', 'item.del', 'item.eject', 'item.move', 'item.patch', 'item.place', 'item.wrap', 'section.add', 'section.copy', 'section.del', 'section.move', 'section.patch']

// @NOTE node は 1 つの page の layout。again で最初の layout へ戻し、form の操作を 1 つ受け取る
const createPage = (tree: Tree) => {
        let map = new Y.Doc().getMap<any>(TREE)
        return {
                again() {
                        map = new Y.Doc().getMap<any>(TREE)
                        map.doc!.transact(() => Object.entries(tree).forEach(([path, item]) => map.set(path, item)))
                },
                dump: (): Tree => Object.fromEntries([...map.entries()].map(([path, item]) => [path, JSON.parse(JSON.stringify({ ...item, seq: undefined }))])),
                ...Object.fromEntries(TYPES.map((type) => [type, (input: object) => createUI({ doc: map.doc! }).run({ page: 'p', type, ...input } as any)])),
        }
}

export const { world, start } = worldOf(RULES)

export const createSim = (title: string, walk: (tree: Tree, judge: any) => Promise<void>) => {
        let [region, tree]: [any, Tree] = [null, {}]
        const t = start(title, { layout: () => createPage(tree) })
        const check = (axis: string, isKept: boolean, seen: () => any) => t.check(axis, isKept, undefined, isKept || seen())
        const page = t.node('page', 'layout')
        const played = async (was: Tree, deed: any) => {
                const { type, ...input } = deed
                if (was === tree) await page.feed({ form: 'again', input: {} })
                const { ok, error } = await page.feed({ form: type, input })
                const [now, key]: [Tree, string] = [await page.dump(), ok?.key ?? '']
                if (error) return (check('half', plain(now) === plain(was), () => now), { now, error })
                const { all, heads, under } = boxesOf(now)
                const [from, to] = [leavesOf(was), leavesOf(now)]
                const own = from.filter((it) => it.key === deed.id || it.key.startsWith(`${deed.id}:`)).map(({ text }) => text)
                const more = type.endsWith('.copy') ? own : type.endsWith('.add') ? [FRESH.text] : []
                const kept = from.map(({ text }) => text).filter((it) => !type.endsWith('.del') || !own.includes(it))
                const wanted = wantedOf(from, deed)
                const groups = all.filter(({ item }) => item.kind === 'group').map(({ key }) => under(key))
                const lists = [heads, ...heads.map(({ key }) => under(key)), ...groups]
                check('leaf', sorted([...kept, ...more]) === sorted(to.map(({ text }) => text)), () => to)
                if (SHIFTS.includes(type)) check('idle', lookOf(was) !== lookOf(now) || heldOf(was) === heldOf(now), () => [was, now])
                if (wanted) check('order', plain(wanted) === plain(to.map(({ text }) => text)), () => [wanted, to])
                check('tidy', lists.every((list) => list.every(({ item }, at) => item.pos === at)) && groups.every((list) => list.length > 1) && heads.every(({ key }) => under(key).length > 0), () => now)
                check('lane', heads.every(({ key }) => placesOf(under(key).map(({ item }) => item)).every(([start, span]) => start + span <= TRACKS)), () => now)
                if (key && !type.endsWith('.del')) check('reply', all.some((it) => it.key === key), () => [key, now])
                return { now, error }
        }
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: 'calm', event: 'small', text: 'plain' }
                        for (const [name, lane] of CASES.filter((_, at) => at % PARTS === seed % PARTS)) {
                                tree = drawn(name, lane)
                                await page.boot()
                                await walk(tree, { check, noted: (step: any) => t.note(plain([name, lane, step])), played })
                                await page.kill()
                        }
                },
                done: () => t.done(region),
        }
}
