import { drive } from 'ai-ax/client/r2'
import { snap } from 'ai-ax/client/share'
import { RULES, createShelf, idsOf, isGone, isTidy, isUnder, plain, shelfOf } from './shelf.ts'
import type { Pair } from './shelf.ts'
import { worldOf } from '../sim.ts'

const PARTS = 100

const CALLS = Object.fromEntries(['move', 'remove', 'restore', 'pin', 'rename', 'create', 'undo', 'redo'].map((name) => [name, name]))

const SCREENS: Record<string, any> = { home: {}, A: { folder: 'A' }, B: { folder: 'A/B' }, trash: { mode: 'trash' } }

const NAMES = ['new', 'r2.txt', '../x', 'a/b', '.trash', ' ', '']

const KEYS = ['Delete', 'Backspace', 'Enter', 'Escape', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight']

const DEEDS: [name: string, input: any][] = [
        ['empty', {}],
        ...['r1.txt', 'A/B/b1.txt', 'new.txt', 'N/M/new.txt', '../x', 'A', 'board', '.trash/t1.txt'].flatMap((path): [string, any][] => [['write', { path, content: 'fresh' }], ['write', { path, content: '' }], ['write', { path, content: 'fresh', etag: 'old' }]]),
        ...['r1.txt', 'A/B/b1.txt', 'lost.txt', 'A', 'board'].flatMap((path) => ['r1', 'txt', '.', 'zz', ''].map((old_string): [string, any] => ['edit', { path, old_string, new_string: 'fresh' }])),
        ...['A', 'A/B', ''].map((dir): [string, any] => ['move', { id: ['r1.txt', 'A/a1.txt', 'C', 'board'], dir }]),
        ['restore', { id: ['.trash/t1.txt', '.trash/old'] }],
        ['remove', { id: ['r1.txt', '.trash/t1.txt', 'A'] }],
]

const MORES = [{}, { shift: true }, { meta: true }]

const rowsOf = (tree: Record<string, any>, { folder = '', mode = '' }: any) => shelfOf(tree).filter((id) => (mode ? id.lastIndexOf('/') === 6 && isGone(id) : !isGone(id) && id.slice(0, Math.max(0, id.lastIndexOf('/'))) === folder))

const pairsOf = (rows: string[]) => [[], ...rows.map((it) => [it]), ...rows.flatMap((one, at) => rows.slice(at + 1).map((it) => [one, it])), rows]

const eventsOf = (rows: string[], checked: string[], picked: string, folders: string[]): [event: any, wanted: string[] | null][] => {
        const isMany = (id: string) => checked.length > 1 && checked.includes(id)
        const mine = (id: string) => (isMany(id) ? checked : [id])
        const own = (id: string, type: string, more: object = {}) => ({ type, id, isMany: isMany(id), ...more })
        return [
                ...rows.flatMap((id): [any, string[] | null][] => [
                        ...[...folders, '', '.trash'].map((to): [any, string[]] => [{ type: 'drop', from: id, id: to, isMany: isMany(id) }, mine(id)]),
                        ...['remove', 'restore'].map((type): [any, string[]] => [own(id, type), mine(id)]),
                        ...NAMES.map((name): [any, string[]] => [{ type: 'rename', id, name }, [id]]),
                        ...[...MORES, { isTouch: true }].map((more): [any, null] => [{ type: 'click', id, rows, ...more }, null]),
                        ...['pin', 'dblclick', 'context', 'check'].map((type): [any, null] => [own(id, type, { x: 1, y: 2, rows }), null]),
                ]),
                ...KEYS.flatMap((key) => MORES.map((more): [any, string[] | null] => [{ type: 'key', key, rows, span: 1, ...more }, /Del|Back/.test(key) ? (checked.length ? checked : [picked]) : null])),
                ...['a', 'z', 'y'].map((key): [any, null] => [{ type: 'key', key, meta: true, rows }, null]),
                ...['folder', 'text', 'planner'].flatMap((kind) => ['', 'A/B'].flatMap((parent) => ['new', 'r1.txt', 'A', ''].map((name): [any, null] => [{ type: 'create', kind, name, parent, then: 'entered' }, null]))),
        ]
}

const played = (snap: any, event: any) => {
        const [next, calls]: [any, [string, any][]] = [structuredClone(snap), []]
        for (const [, op, ...args] of drive.explain(drive.compile(event, snap))) {
                if (op === 'put') next[args[0]] = { ...next[args[0]], ...args[1] }
                if (op === 'state') Object.assign(next, args[0])
                if (op === 'call') calls.push([args[0], args[1]])
        }
        return { next, calls }
}

const met = new Set<string>()

const TYPES = ['drop', 'remove', 'restore', 'rename', 'click', 'pin', 'dblclick', 'context', 'check', 'key', 'create']

// @NOTE node は file の一覧を開いた 1 つの tab。show で画面を決めて、form の event を 1 つ受ける (画面は進めない)
const createScreen = (tree: any, local: any) => {
        let scene: any = {}
        return {
                show: ({ name, checked, picked }: any) => void (scene = { ...tree, mode: '', folder: '', file: '', query: '', menu: '', sort: '', filters: {}, expand: [], pins: [], picked, ...SCREENS[name], drive: { ...local, checked, anchor: checked.at(-1) ?? picked } }),
                ...Object.fromEntries(TYPES.map((type) => [type, (event: any) => played(scene, { type, ...event })])),
        }
}

export const { world, start } = worldOf(RULES)

export const sim = ({ title }: { title: string }) => {
        let [region, was, local, made]: any[] = [null, null, null, 0]
        const t = start(title, { shelf: () => createShelf(t.store(`shelf${++made}`)), tab: () => createScreen(was.tree, local) })
        const check = (axis: string, isKept: boolean, seen: () => any) => t.check(axis, isKept, undefined, isKept || seen())
        const booted = async (name: string) => {
                const node = t.node(name, name)
                await node.boot()
                return node
        }
        const broken = async (name: string, input: any, rest: Pair[], held: string[], left: number, isAfter: boolean) => {
                const shelf = await booted('shelf')
                await shelf.feed({ form: 'fail', input: { left, isAfter } })
                await shelf.feed({ form: name, input })
                await shelf.feed({ form: 'fail', input: {} })
                const { bodies: now, tree } = await shelf.dump()
                check('kept', isTidy(tree, now) && rest.every(([, text]) => now.some((it: Pair) => it[1] === text)) && held.every((path) => now.some((it: Pair) => it[0] === path)), () => [now, shelfOf(tree)])
                await shelf.feed({ form: 'empty', input: {} })
                const still = (await shelf.dump()).bodies
                check('empty', plain(still) === plain(now.filter(([path]: Pair) => !isGone(path))), () => [now, still])
                await shelf.kill()
        }
        const ran = async (name: string, input: any) => {
                const [shelf, ids, isText] = [await booted('shelf'), idsOf({ id: input.id ?? input.path }), /write|edit/.test(name)]
                const isHit = ([path]: Pair) => ids.some((id) => isUnder(path, id))
                const isLost = (it: Pair) => isGone(it[0]) && (name === 'empty' || (name === 'remove' && isHit(it)))
                const held = isText ? was.bodies.filter(isHit).map(([path]: Pair) => path) : []
                const isNew = name === 'create' || (name === 'write' && !held.length)
                const rest = was.bodies.filter((it: Pair) => !isLost(it) && !held.includes(it[0]))
                await shelf.feed({ form: name, input })
                const { calls, bodies: now, tree } = await shelf.dump()
                check('calm', rest.every((it: Pair) => isHit(it) || now.some((one: Pair) => plain(one) === plain(it))) && rest.every(([, text]: Pair) => now.some((it: Pair) => it[1] === text)), () => [rest, now])
                check('shelf', isTidy(tree, now), () => [now, shelfOf(tree)])
                const isSame = plain([shelfOf(tree), now]) === plain([shelfOf(was.tree), was.bodies])
                if (!isSame && !was.bodies.some(isLost) && !/undo|redo/.test(name)) {
                        await shelf.feed({ form: 'undo', input: {} })
                        const own = (shelf: string[]) => shelf.filter((id) => !isNew || !isGone(id))
                        const back = await shelf.dump()
                        check('undo', plain(own(shelfOf(back.tree))) === plain(own(shelfOf(was.tree))) && (isNew || plain(back.bodies) === plain(was.bodies)), () => [shelfOf(back.tree), back.bodies])
                }
                await shelf.kill()
                for (let left = 1; left <= calls; left++) for (const isAfter of [false, true]) await broken(name, input, rest, held, left, isAfter)
        }
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: 'calm', event: 'small', text: 'plain' }
                        was = await (await booted('shelf')).dump()
                        local = played({ ...snap(), ...was.tree }, { type: 'boot', calls: CALLS, self: 'planner', gone: 'gone', lost: 'lost', refuse: 'refuse' }).next.drive
                        const [tab, folders] = [await booted('tab'), shelfOf(was.tree).filter((id) => was.tree[`files/${id}`].kind === 'folder' && !isGone(id))]
                        const cases = Object.keys(SCREENS).flatMap((name) => {
                                const rows = rowsOf(was.tree, SCREENS[name])
                                return pairsOf(rows).flatMap((checked) => [...new Set([rows[0], rows.at(-1)!, ''])].map((picked) => ({ name, rows, checked, picked })))
                        })
                        for (const [name, input] of DEEDS.filter((_, at) => at % PARTS === seed % PARTS)) await ran(name, input)
                        for (const { name, rows, checked, picked } of cases.filter((_, at) => at % PARTS === seed % PARTS)) {
                                await tab.feed({ form: 'show', input: { name, checked, picked } })
                                for (const [{ type, ...event }, wanted] of eventsOf(rows, checked, picked, folders)) {
                                        const { next, calls } = (await tab.feed({ form: type, input: event })).ok
                                        const marks = [next.drive.checked, next.picked].flat().filter(Boolean)
                                        check('shown', marks.every((id: string) => rows.includes(id)), () => marks)
                                        for (const [call, input] of calls.filter(([call]: string[]) => CALLS[call])) {
                                                if (wanted) check('target', plain(idsOf(input).sort()) === plain([...new Set(wanted)].sort()), () => [input, wanted])
                                                const key = plain([call, input])
                                                if (!met.has(key)) await (met.add(key), ran(call, input))
                                        }
                                }
                        }
                },
                done: () => t.done(region),
        }
}
