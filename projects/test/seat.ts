import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as Y from 'yjs'
import { createBook } from 'ai-ax/server'
import { createDB, memStore } from 'ai-ax/server/db'
import { createUI } from 'ai-ax/server/ui'
import { TREE } from 'ai-ax/share'
import { worldOf } from './sim.ts'

type Tree = Record<string, any>

export const RULES: Record<string, string> = {
        undo: '列、行、page、field のどの操作も、undo すると layout と table が操作の前と、redo すると後と一致する',
        seat: 'field のある page に追加した列は、どの操作で追加しても field が作られ、既存の列の layout は変わらない',
        gone: '削除した列と古い名前を参照する item は、どの操作の後にも残らない',
        half: 'reject された操作は、layout も table も変更しない',
        far: '他の client が別の操作をした後に自分の操作を undo しても、自分の操作で作った field を除き、他の client が残した field と、他の client が置いた文字の item が全て残り、他の client が作った section の内容は変わらない',
        again: '他の client が別の操作をした後に自分の操作を undo して redo すると、他の client の操作の後の layout と table に戻る',
        free: '他の client が変更したのが、自分の操作で変わっていない cell だけなら、自分の undo は reject されない',
        stack: '他の client が別の操作をした後に自分の操作を undo しても redo しても、縦並びは 2 つ以上の item を持つ',
        kept: '他の client が書き換えた文字は、自分の操作を undo しても redo しても、書き換えた後の文字のまま残る',
        named: '他の client が cell を書いた後や、page や列を rename した後に自分の操作を undo すると、他の client だけが操作した時と同じ layout と table になる (解除していた縦並びのラベルは、解除する前の文字で戻る)',
}

const PARTS = 100

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite.wasm')))

const ORDER = `select i."name" from pragma_table_info(?1) i left join "_style" s on s."page" = ?1 and s."row" = 0 and s."col" = i."name" and s."name" = 'order' where i."cid" > 0 order by coalesce(cast(s."value" as real), i."cid"), i."cid"`

const KIT = { page: ['page'], row: [['row', 'page']], col: [['shown']], item: [], label: 'text', fresh: { kind: 'field' }, copies: ['cols/', 'rows/', 'marks/'] }

const BONDS: Record<string, string[]> = { field: ['col'], chart: ['col', 'x', 'ys'] }

const field = (col: string) => ({ kind: 'field', col })

const PLACES: Record<string, (col: string) => any[][]> = {
        none: () => [],
        field: (col) => [[field(col)]],
        twice: (col) => [[field(col)], [{ kind: 'text', text: 'memo' }, field(col)]],
        stack: (col) => [[{ kind: 'group', items: [{ kind: 'text', text: col }, field(col)] }]],
        chart: (col) => [[{ kind: 'chart', x: col, ys: ['c'] }]],
        line: (col) => [[{ kind: 'chart', x: 'c', ys: [col] }]],
        both: (col) => [[field(col), { kind: 'chart', x: col, ys: [col, 'c'] }]],
}

const db = (type: string, more: object = {}) => ({ op: { type, page: 'p', ...more } })

// @NOTE PUT は、最後の section (自分が作成した直後の section であることが多い) の中に、他の client が文字の item を置く
const PUT = db('item.put')

// @NOTE FILL は、最後の縦並び (自分が作成した直後の縦並びであることが多い) の中に、他の client が文字の item を置く
const FILL = db('item.fill')

// @NOTE EDIT は、最後の文字の item (自分が移動した直後の item であることが多い) を、他の client が書き換える
const EDIT = db('item.edit')

const LATE = db('item.edit', { text: 'later' })

const [BACK, AGAIN] = ['undo', 'redo'].map((type) => ({ op: { type } }))

const COLS = [['d'], ['d', 'e'], ['a']].flatMap((col) => [{ col }, { col, before: 'a' }])

const DEEDS = [
        ...COLS.map((it) => db('col.add', it)),
        db('field.add', { col: 'd' }),
        ...[['a'], ['b'], ['a', 'b'], ['a', 'b', 'c']].map((col) => db('col.del', { col })),
        ...[['a', 'z'], ['a', 'b'], ['b', 'c'], ['a', 'A']].map(([col, name]) => db('col.name', { col, name })),
        ...['a', 'b'].map((col) => db('col.clear', { col })),
        ...[{ a: 'z' }, { a: 'b' }, { a: 'b', b: 'a' }, { d: 'z' }, undefined].flatMap((names) => [['a'], ['a', 'd'], ['d', 'e']].map((cols) => db('cells', { row: 1, cols, rows: [cols.map(() => '9')], names, grow: true }))),
        ...[['a'], ['a', 'd'], ['d', 'e']].map((names) => db('import', { names, rows: [names.map(() => '8')], grow: true })),
        db('import', { page: 'q', names: ['a', 'd'], rows: [['1', '2']] }),
        ...[[['1', '2'], ['9', '9']], [['1', '9'], ['4', '9']]].map((rows) => db('cells', { row: 1, cols: ['a', 'b'], rows })),
        ...[{}, { cells: { a: '5' } }].map((it) => db('row.add', it)),
        ...['row.copy', 'row.clear', 'row.del'].map((type) => db(type, { row: type === 'row.del' ? [1] : 1 })),
        db('page.add', { page: 'q', names: ['a', 'd'] }),
        ...[{}, { bare: true }].map((it) => db('page.copy', { name: 'q', ...it })),
        ...['q', 'P'].map((name) => db('page.name', { name })),
        db('page.del'),
        ...[0, 1, 2, 3].flatMap((nth) => ['item.del', 'item.copy', 'item.eject', 'section.del', 'section.copy'].map((type) => ({ op: { type, page: 'p', nth } }))),
        ...[[0, 1], [1, 0], [2, 0], [0, 3]].map(([nth, to]) => ({ op: { type: 'item.wrap', page: 'p', nth, to, side: 'top' } })),
]

const TYPES = [...new Set([...DEEDS, BACK, AGAIN, PUT, FILL, EDIT].map(({ op }) => op.type))]

const fed = ({ op: { type, ...input } }: any) => ({ form: type, input })

// @NOTE WRITTEN は、上の 2 つの cells が同じ値を書いた cell を、他の client が後から変更する
const WRITTEN = db('cells', { row: 1, cols: ['a'], rows: [['7']] })

const FARS = [null, WRITTEN, PUT, FILL, EDIT, ...DEEDS.filter(({ op }) => ['col.add', 'col.del', 'col.name', 'section.del', 'section.copy', 'item.copy', 'item.del', 'item.eject', 'page.name', 'row.del'].includes(op.type))]

// @NOTE 自分が作った page を、他の client が rename する
const RENAMED = db('page.name', { page: 'q', name: 'r' })

const farsOf = ({ op }: any, isWide: boolean) => [...(isWide ? FARS : [null]), ...(op.page === 'q' || op.name === 'q' ? [RENAMED] : [])]

const placesOf = (bond: string) => Object.keys(PLACES).filter((it) => bond === 'chart' || !['chart', 'line', 'both'].includes(it))

const CASES = Object.keys(BONDS).flatMap((bond) => placesOf(bond).flatMap((a) => placesOf(bond).flatMap((b) => ['none', 'field'].flatMap((c) => DEEDS.flatMap((deed) => farsOf(deed, a !== b && b === 'field' && c === 'field').map((far) => ({ bond, at: { a, b, c }, deed, far })))))))

const sorted = (value: any): any => (value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, sorted(value[key])])) : value)

const plain = (value: any) => JSON.stringify(sorted(value))

const keysOf = (tree: Tree, page: string) => Object.keys(tree).filter((it) => it.startsWith(`pages/${page}/sections/`)).map((it) => it.split('/').slice(3).filter((_, at) => at % 2 === 0).join(':'))

// @NOTE 1 つの room (database と layout と undo log) を作り、その room に接続する client の作り方を返す。node は 1 つの client で、form は操作の種類
const createDesk = async (bond: string, at: Record<string, string>) => {
        const doc = new Y.Doc()
        const [map, base] = [doc.getMap<any>(TREE), createDB({ wasm, store: memStore(), doc })]
        const book = createBook({ db: base, grid: createUI({ doc }), refs: { ...KIT, field: BONDS[bond] } })
        let turn = 0
        const seen = async () => {
                const tree: Tree = Object.fromEntries([...map.entries()].filter(([key]) => /^(pages|cols)\//.test(key)).map(([key, item]) => [key, { ...item, seq: undefined }]))
                const tables: Record<string, any[][]> = {}
                for (const page of new Set<string>(base.moves().schema.map(([it]) => it))) {
                        const cols = (await base.run({ type: 'query', text: ORDER, params: [page] })).map(([it]: string[]) => it)
                        tables[page] = [cols, ...(await base.run({ type: 'query', text: `select ${['_id', ...cols].map((it) => `"${it}"`).join()} from "${page}" order by "_id"` }))]
                }
                return { tree, tables }
        }
        const act = async ({ nth, to, ...op }: any, id: string) => {
                turn++
                const all = keysOf(map.toJSON(), 'p').filter((it) => it.includes(':') === op.type.startsWith('item'))
                // @NOTE service の [列を追加] と同じ 2 つの操作。列を追加すると field が 1 つ置かれ、指定した場所へ移動する時にその 1 つが消える
                if (op.type === 'item.put') return book.grid({ type: 'item.add', page: op.page, item: { kind: 'text', text: 'note' }, container: keysOf(map.toJSON(), 'p').findLast((it) => !it.includes(':')) }, null, turn, id)
                if (op.type === 'item.fill') return book.grid({ type: 'item.add', page: op.page, item: { kind: 'text', text: 'note' }, container: all.findLast((it) => it.split(':').length === 2 && map.get(`pages/p/sections/${it.replace(':', '/grid/')}`)?.kind === 'group') }, null, turn, id)
                if (op.type === 'item.edit') return book.grid({ type: 'item.patch', page: op.page, id: all.findLast((it) => map.get(`pages/p/sections/${it.replace(':', '/grid/').replace(':', '/items/')}`)?.kind === 'text') ?? '', patch: { text: op.text ?? 'edited' } }, null, turn, id)
                if (op.type === 'field.add') await book.db({ type: 'col.add', page: op.page, col: [op.col], id }, null, turn)
                if (op.type === 'field.add') return book.grid({ type: 'item.add', page: op.page, item: field(op.col), only: true, container: all[0] }, null, turn, id)
                if (!/^(item|section)\./.test(op.type)) return book.db({ ...op, id }, null, turn)
                const told = await book.grid({ ...op, id: all[nth] ?? '', ...(to === undefined ? {} : { target: all[to] ?? '' }) }, null, turn, id)
                if (told?.cols?.length) await book.db({ type: 'col.del', page: 'p', col: told.cols, id }, null, turn)
        }
        await base.run({ type: 'open' })
        await book.db({ type: 'page.add', page: 'p', names: ['a', 'b', 'c'], id: 'none' })
        await book.db({ type: 'import', page: 'p', names: ['a', 'b', 'c'], rows: [['1', '2', '3'], ['4', '5', '6']], id: 'none' })
        for (const key of keysOf(map.toJSON(), 'p').filter((it) => !it.includes(':'))) await book.grid({ type: 'section.del', page: 'p', id: key }, null, 0, 'none')
        // @NOTE 先に 4 つ作って削除し、id の番号を進める。section の id が 1 桁と 2 桁にまたがり、並び順の番号が同じになった時の順序が id の文字列の順序と異なる場合を通る
        for (let nth = 0; nth < 4; nth++) await book.grid({ type: 'section.add', page: 'p', items: [{ kind: 'text', text: '' }] }, null, 0, 'none')
        for (const key of keysOf(map.toJSON(), 'p').filter((it) => !it.includes(':'))) await book.grid({ type: 'section.del', page: 'p', id: key }, null, 0, 'none')
        for (const [col, place] of Object.entries(at)) for (const items of PLACES[place](col)) await book.grid({ type: 'section.add', page: 'p', items }, null, 0, 'none')
        return (id: string) => ({ dump: seen, ...Object.fromEntries(TYPES.map((type) => [type, (input: any) => act({ type, ...input }, id)])) })
}

interface Seen {
        tree: Tree
        tables: Record<string, any[][]>
}

const usesOf = ({ tree }: Seen, page: string) => Object.entries(tree).flatMap(([path, { col, x, ys = [] }]) => (path.startsWith(`pages/${page}/sections/`) ? [col, x, ...ys] : [])).filter(Boolean)

const colsOf = ({ tables }: Seen, page: string): string[] => tables[page]?.[0] ?? []

const unlabelled = ({ tree, tables }: Seen) => ({ tables, tree: Object.fromEntries(Object.entries(tree).map(([path, it]) => [path, path.includes('/items/') && it.kind === 'text' ? { ...it, text: '' } : it])) })

const gapOf = (want: Seen, seen: Seen) => {
        const [from, to] = [want, seen].map(({ tree, tables }) => ({ ...tree, ...tables }) as Record<string, any>)
        return Object.keys({ ...from, ...to }).filter((key) => plain(from[key]) !== plain(to[key])).map((key) => [key, from[key] ?? null, to[key] ?? null])
}

const movedOf = (want: Seen, seen: Seen) => {
        const [from, to] = [want, seen].map(({ tables }) => Object.fromEntries(Object.entries(tables).flatMap(([page, [cols, ...rows]]) => rows.flatMap(([id, ...row]) => row.map((text, at) => [`${page}/${id}/${cols[at]}`, `${text}`])))))
        return Object.keys({ ...from, ...to }).filter((key) => from[key] !== to[key])
}

const textsOf = ({ tree }: Seen) => Object.keys(tree).filter((path) => tree[path].kind === 'text').map((path) => [path.split('/').slice(3).join('/'), tree[path].text])

const saidOf = ({ tree }: Seen, word: string) => plain(Object.keys(tree).filter((path) => String(tree[path].text ?? '').includes(word)).map((path) => path.split('/').at(-1)))

const loneOf = ({ tree }: Seen) => Object.keys(tree).filter((path) => tree[path].kind === 'group' && Object.keys(tree).filter((key) => key.startsWith(`${path}/items/`)).length < 2)

const bareOf = (seen: Seen, page: string) => {
        const placed = Object.entries(seen.tree).flatMap(([path, { kind, col }]) => (path.startsWith(`pages/${page}/`) && kind === 'field' ? [col] : []))
        return colsOf(seen, page).filter((col) => !placed.includes(col))
}

export const { world, start } = worldOf(RULES)

export const sim = ({ title }: { title: string }) => {
        let [region, seat]: [any, (id: string) => any] = [null, () => null]
        const t = start(title, { person: (who) => seat(who) })
        const check = (axis: string, isKept: boolean, seen: () => any) => t.check(axis, isKept, undefined, isKept || seen())
        const live: ReturnType<typeof t.node>[] = []
        const seated = async (who: string) => {
                const node = t.node(who, 'person')
                await node.boot()
                live.push(node)
                return node
        }
        const held = (now: Seen, note: string) => {
                const stray = Object.keys(now.tables).flatMap((page) => usesOf(now, page).filter((col) => !colsOf(now, page).includes(col)).map((col) => [page, col]))
                check('gone', stray.length === 0, () => [note, stray])
        }
        const played = async ({ bond, at, deed, far }: (typeof CASES)[number]) => {
                seat = await createDesk(bond, at)
                const [me, you] = [await seated('me'), await seated('you')]
                const was: Seen = await me.dump()
                const { error: told } = await me.feed(fed(deed))
                const now: Seen = await me.dump()
                if (told) return check('half', plain(now) === plain(was), () => [told, was, now])
                held(now, 'now')
                const [old, bare] = [bareOf(was, 'p').length, bareOf(now, 'p')]
                const isMore = colsOf(now, 'p').length > colsOf(was, 'p').length
                if (isMore && old < colsOf(was, 'p').length) check('seat', bare.length <= old, () => [bare, was.tree, now.tree])
                if (plain(was) === plain(now)) return
                if (far) {
                        if ((await you.feed(fed(far))).error) return
                        const mid: Seen = await me.dump()
                        const [mine, { error: barred }] = [movedOf(was, now), await me.feed(fed(BACK))]
                        if (far === WRITTEN && !movedOf(now, mid).some((it) => mine.includes(it))) check('free', !barred, () => [barred, mine])
                        if (barred) return check('half', plain(await me.dump()) === plain(mid), () => ['undo', mid])
                        const back: Seen = await me.dump()
                        const named = (path: string) => (far.op.type === 'page.name' ? path.replace(`pages/${far.op.page}/`, `pages/${far.op.name}/`) : path)
                        const fieldsOf = ({ tree }: Seen) => Object.keys(tree).filter((path) => tree[path].kind === 'field')
                        const home = (path: string) => (deed.op.type === 'page.name' ? path.replace(`pages/${deed.op.name}/`, 'pages/p/') : path)
                        const [old, made, kept, left] = [fieldsOf(was).map(named), fieldsOf(now).map(named).map(home), fieldsOf(mid).map(home), fieldsOf(back)]
                        // @NOTE 縦並びが解除されると中の item は 1 階層上へ移動するので、同じ section に同じ id で同じ種類の item が有れば残っていると判定する
                        const isLeft = (path: string, kind: string) => Object.keys(back.tree).some((key) => back.tree[key].kind === kind && key.split('/')[3] === path.split('/')[3] && key.split('/').at(-1) === path.split('/').at(-1))
                        const lost = kept.filter((path) => (old.includes(path) || !made.includes(path)) && !left.includes(path) && !isLeft(path, 'field'))
                        held(back, 'far')
                        const isTwin = far.op.type === 'page.name' && (deed.op.type.startsWith('page.') || deed.op.page === 'q')
                        // @NOTE 他の client が、自分が追加した直後の列の field を複製するか別の場所へ移動していたら、列を undo するとその field も消える。列の無い field は置けないので判定から除く
                        const isBorrowed = /copy$|eject$/.test(far.op.type) && fieldsOf(mid).some((path) => !fieldsOf(now).includes(path) && !colsOf(was, 'p').includes(mid.tree[path].col))
                        const put = Object.keys(mid.tree).filter((path) => mid.tree[path].kind === 'text' && !Object.keys(now.tree).map(named).includes(path) && !isLeft(home(path), 'text'))
                        // @NOTE 他の client が作った section の内容は、自分の undo で増減しない
                        const insideOf = ({ tree }: Seen, path: string) => plain(Object.keys(tree).filter((key) => key.startsWith(`${path}/`)).map((key) => key.slice(path.length)))
                        const mixed = Object.keys(mid.tree).filter((path) => /sections\/[^/]+$/.test(path) && !Object.keys(now.tree).map(named).includes(path) && insideOf(mid, path) !== insideOf(back, home(path)))
                        if (!isTwin && !isBorrowed) check('far', lost.length === 0 && put.length === 0 && mixed.length === 0, () => ['', lost, put, mixed, mid, back])
                        check('stack', loneOf(back).length === 0, () => ['undo', loneOf(back)])
                        if (far === EDIT) check('kept', saidOf(back, 'edited') === saidOf(mid, 'edited'), () => ['undo', textsOf(mid), textsOf(back)])
                        const { error: stuck } = await me.feed(fed(AGAIN))
                        const again: Seen = await me.dump()
                        check('stack', loneOf(again).length === 0, () => ['redo', loneOf(again)])
                        if (far === EDIT) check('kept', saidOf(again, 'edited') === saidOf(mid, 'edited'), () => ['redo', textsOf(mid), textsOf(again)])
                        // @NOTE undo した後で他の client が書き換えても、redo は他の client の文字を古い文字へ戻さない
                        if ((far === FILL || far === EDIT) && !stuck && !(await me.feed(fed(BACK))).error && !(await you.feed(fed(LATE))).error) {
                                const late: Seen = await me.dump()
                                const isDone = !(await me.feed(fed(AGAIN))).error
                                const last: Seen = await me.dump()
                                check('kept', saidOf(last, 'later') === saidOf(late, 'later'), () => ['late', isDone, textsOf(late), textsOf(last)])
                                check('stack', loneOf(last).length === 0, () => ['late', loneOf(last)])
                        }
                        // @NOTE 縦並びを解除した field の列を他の client が削除すると、undo で見出しの文字も削除され、redo しても戻らない。列が無い見出しなので判定から除く
                        const isCut = deed.op.type === 'item.eject' && colsOf(mid, 'p').length < colsOf(now, 'p').length
                        if (!isCut && !isBorrowed) check('again', plain(again) === plain(stuck ? back : mid), () => [stuck, gapOf(stuck ? back : mid, again)])
                        seat = await createDesk(bond, at)
                        const other = await seated('you')
                        // @NOTE 見出しを入れ替えた後の「a」は別の列なので、他の client だけが書いた時とは比較できない
                        const isSwapped = far === WRITTEN && 'names' in deed.op && !!deed.op.names
                        if (isTwin || isSwapped || !/cells$|\.name$/.test(far.op.type) || (await other.feed(fed(far))).error) return
                        const [alone, headsOf]: [Seen, (seen: Seen) => string] = [await other.dump(), ({ tables }) => plain(Object.values(tables).map(([cols]) => cols))]
                        if (headsOf(alone) === headsOf(back)) check('named', plain(unlabelled(back)) === plain(unlabelled(alone)), () => gapOf(unlabelled(alone), unlabelled(back)))
                        return
                }
                for (const [step, want] of [[BACK, was], [AGAIN, now]] as const) {
                        const { error: note } = await me.feed(fed(step))
                        const back = await me.dump()
                        check('undo', plain(back) === plain(want), () => [step.op.type, note, want, back])
                }
        }
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: 'calm', event: 'small', text: 'plain' }
                        for (const one of CASES.filter((_, at) => at % PARTS === seed % PARTS)) {
                                t.note([one.bond, ...Object.values(one.at), ...[one.deed, one.far].flatMap((it) => (it ? [it.op.type, plain({ ...it.op, type: undefined, page: undefined })] : []))].join(' '))
                                await played(one)
                                for (const node of live.splice(0)) await node.kill()
                        }
                },
                done: () => t.done(region),
        }
}
