import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as Y from 'yjs'
import { createGrid } from 'ai-ax/client/db'
import { createDB, memStore } from 'ai-ax/server/db'
import { clockOf, reached } from 'ai-ax/share'
import { NEXT, boundsOf, filled, followed, inked, inkOf, pinned, ranked, shifted, slid, textOf } from './model.ts'
import type { Model, Shift, Table } from './model.ts'

export const RULES: Record<string, string> = {
        cursor: '枠と範囲は、押した key と click のとおりの行と列に出る',
        shown: '表に出ている行は、同じ条件で選び、数、文字、空の順に並べた行と一致する',
        typed: '入力は、選んでいる cell と範囲だけを変える',
        copy: 'copy した内容は、選んだ範囲の全ての行と列と一致する',
        ink: '太字と塗りは、選んだ範囲の全ての cell に付き、入力し直しても残る',
        undo: '元に戻すと編集の前と、やり直すと編集の後と一致する',
}

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite.wasm')))

const tick = () => new Promise<void>((done) => void setImmediate(done))

const quoted = (name: string) => `"${name.replace(/"/g, '""')}"`

export const plain = (value: any) => JSON.stringify(value)

export const createDesk = (below: (count: number) => number) => {
        const [axes, used, fails, log]: [Record<string, number[]>, Record<string, number[]>, any[], string[]] = [{}, {}, [], []]
        const [store, near, clip] = [memStore(), new Y.Doc(), { text: '', looks: [] as any[][] }]
        const model: Model = { ids: [], cols: [], cur: null, far: null, start: 0 }
        const lag = async (count: number) => count > 0 && (await tick(), await lag(count - 1))
        let [far, db, isAsleep]: [Y.Doc, any, boolean] = [new Y.Doc(), null, true]
        const woken = async () => {
                if (!isAsleep) return db
                isAsleep = false
                far = new Y.Doc()
                far.on('update', (update: Uint8Array) => void lag(1).then(() => Y.applyUpdate(near, update)))
                db = createDB({ wasm, store, doc: far })
                await db.run({ type: 'open' })
                Y.applyUpdate(far, Y.encodeStateAsUpdate(near))
                return db
        }
        const nap = async () => void (await db.run({ type: 'save' }), (isAsleep = true))
        const run = (op: any) => lag(below(3)).then(woken).then((db) => db.run(op)).then((value: any) => lag(1).then(() => reached(near, clockOf(far))).then(() => value))
        const query = (text: string): Promise<any[][]> => woken().then((db) => db.run({ type: 'query', text }))
        const looked = (html: string) => JSON.parse((html.match(/data-ai-ax="([^"]*)"/)?.[1] ?? '[]').replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code)))
        const paper = { writeText: (text: string) => void Object.assign(clip, { text, looks: [] }), write: ([item]: any[]) => item.then(([text, html]: string[]) => void Object.assign(clip, { text, looks: looked(html) })) }
        Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard: paper } })
        Object.assign(globalThis, { ClipboardItem: function (kinds: any) { return Promise.all(['text/plain', 'text/html'].map((kind) => kinds[kind].then((blob: Blob) => blob.text()))) } })
        const grid = createGrid({ doc: near, id: 'me', send: run })
        let turns = 0
        grid.subscribe(() => void turns++)
        let table: Table = { ids: [], cols: [], rows: [] }
        let look: any = { by: '', desc: false, search: '' }
        const check = (axis: string, isKept: boolean, seen: () => any) => {
                ;(axes[axis] ??= [0, 0])[isKept ? 0 : 1]++
                if (!isKept) fails.push({ axis, note: RULES[axis], known: '', at: log.length, step: log.at(-1) ?? '', seen: plain(seen()).slice(0, 900) })
                return isKept
        }
        const settle = async () => { for (let at = 0; at < 16; at++) await grid.idle().then(tick) }
        let [span, keep]: [number[], number[]] = [[0, 0], []]
        const first = () => Math.max(0, model.ids.indexOf(grid.snap().rows[0]?.[0]))
        return {
                axes, used, fails, log, clip, model, run, check, settle, first,
                snap: grid.snap,
                table: () => table,
                look: () => look,
                held: () => keep,
                hold: (ids: number[]) => void (keep = look.search ? [...new Set([...keep, ...ids.filter((id) => id > 0)])] : []),
                async look_to(next: any) {
                        if (plain(look) !== plain(next)) keep = []
                        look = next
                },
                async act(name: string, ...events: any[]) {
                        ;(used[name] ??= [0, 0])[0]++
                        const isSlept = !['redo', 'again'].includes(name) && below(10) === 0
                        if (isSlept) await nap()
                        log.push(`${isSlept ? 'asleep ' : ''}${name} ${plain(events)}`)
                        span = [first(), grid.snap().rows.length]
                        turns = 0
                        for (const event of events) event === null ? await tick() : grid.dispatch(event)
                        await settle()
                        check('cursor', turns < 60 * (events.length + 1), () => ['endless', turns, events.length])
                        const { at, far, sel, top, skip, from, keep } = grid.snap()
                        log[log.length - 1] += ` → ${plain({ at, far, sel, top, skip, from, keep })}`
                },
                async read(shifts: Shift[] = [], isSlid = false) {
                        const [was_model, isFlat] = [{ ...model }, !look.by && !look.search]
                        const [was, cols] = [table.ids, grid.snap().fields.map(([name]) => name)]
                        const kept = (await query(`select name from pragma_table_info('p') where name <> '_id'`)).map(([name]) => name)
                        const rows = await query(`select "_id", ${cols.map(quoted).join(', ')} from p order by "_id"`)
                        keep = isSlid ? pinned(keep, was, shifts) : keep
                        const inks = Object.fromEntries((await query(`select "row" || '/' || "col", json_group_object("name", "value") from (select "row", "col", "name", "value" from _style where "page" = 'p' and "row" > 0 and "name" = 'fill' union all select m."row", m."col", m."name", m."stop" from _mark m where "page" = 'p') group by 1`)).map(([at, ink]) => [at, JSON.parse(ink)]))
                        const dyed = (id: number, col: string, text: string) => {
                                const { bold, fill } = inks[`${id}/${col}`] ?? {}
                                check('ink', bold === undefined || Number(bold) === text.length, () => ['bold', id, col, bold, text])
                                return inked(text, { bold: bold !== undefined, fill })
                        }
                        const where = look.search ? `where "_id" in (${keep.join()}) or ${cols.map((col) => `instr(lower(${quoted(col)}), '${look.search}') > 0`).join(' or ')}` : ''
                        const ids = ranked((await query(`select "_id", ${look.by ? quoted(look.by) : "''"} from p ${where}`)).map(([id, text]) => [id, text ?? '']), look.desc)
                        check('shown', plain([...cols].sort()) === plain([...kept].sort()), () => ['cols', cols, kept])
                        table = { ids: rows.map(([id]) => id), cols, rows: rows.map(([id, ...row]) => row.map((text, at) => dyed(id, cols[at], text ?? ''))) }
                        Object.assign(model, followed(model, { ids, cols }, (id) => table.ids[shifted(was.indexOf(id), shifts)] ?? -1, (row) => (isFlat && was.length > 0 ? slid(row, shifts) : row)))
                        const { cur: at, far: to } = was_model
                        const isNear = (aim: any) => !aim || aim.row < 0 || aim.row === NEXT || (aim.row >= span[0] && aim.row < span[0] + span[1])
                        const isLeft = (aim: any) => aim && aim.row >= 0 && aim.row !== NEXT && !ids.includes(table.ids[shifted(was.indexOf(was_model.ids[aim.row]), shifts)])
                        const isSeen = (aim: any) => !aim || aim.row < 0 || aim.row === NEXT || (aim.row >= span[0] && aim.row < span[0] + Math.max(span[1], grid.snap().rows.length))
                        const isLost = !(isSeen(model.cur) && isSeen(model.far)) || isLeft(at) || isLeft(to)
                        if (!isFlat && !['col', 'page'].includes(was_model.all ?? '') && isNear(at) && isNear(to) && isLost && !grid.snap().far) model.far = null
                        Object.assign(model, filled(model))
                        return !isFlat && !(isNear(at) && isNear(to))
                },
                seen() {
                        const snap = grid.snap()
                        span = [first(), snap.rows.length]
                        const names = snap.head.map((name) => model.cols.indexOf(name))
                        const want = model.ids.slice(first(), first() + snap.tall + 10).map((id) => [id, ...names.map((at) => table.rows[table.ids.indexOf(id)][at])])
                        const dyed = snap.rows.map(([id, ...row]) => [id, ...row.map((text, at) => inked(text ?? '', { bold: !!snap.marks[`${id}/${snap.head[at]}`]?.some(([, , name]: any) => name === 'bold'), fill: snap.styles[`${id}/${snap.head[at]}/fill`] }))])
                        check('ink', plain(dyed) === plain(want), () => [dyed.flat().filter((it) => !want.flat().includes(it)).slice(0, 4), want.flat().filter((it) => !dyed.flat().includes(it)).slice(0, 4)])
                        check('shown', plain(snap.rows.map(([id, ...row]) => [id, ...row.map((text) => text ?? '')])) === plain(want.map(([id, ...row]) => [id, ...row.map(textOf)])), () => [snap.rows.map(([id]) => id), want.map(([id]) => id), keep, snap.note])
                        const isNext = model.cur?.row === NEXT
                        if (!model.cur || (model.cur.row >= 0 && !model.ids.length && !isNext)) return check('cursor', snap.sel === null, () => [snap.sel, snap.at])
                        const slot = model.cur.row < 0 ? -1 : isNext ? snap.rows.length : model.cur.row - first()
                        const isEnd = snap.rows.length < snap.tall + 10
                        const isNear = model.cur.row < 0 || (isNext ? isEnd : slot >= 0 && slot < snap.rows.length)
                        const isSame = isNear ? plain(snap.sel) === plain([slot, model.cur.col]) : snap.sel === null
                        const [top, left, bottom, right] = boundsOf(model)
                        const range = [Math.max(top - first(), 0), left, Math.min(bottom - first(), snap.tall - 1, snap.rows.length - 1), right]
                        const isSpan = plain(snap.range) === plain(model.far && range[0] <= range[2] ? range : null)
                        check('cursor', isSame && isSpan, () => ({ sel: snap.sel, want: [slot, model.cur!.col], range: snap.range, span: range, model: [model.cur, model.far], at: snap.at, far: snap.far, top: snap.top, skip: snap.skip }))
                },
                async open(rows: string[][]) {
                        await (await woken()).run({ type: 'import', page: 'p', names: ['a', 'b', 'c', 'd'], rows })
                        await settle()
                        grid.dispatch({ type: 'page', page: 'p' })
                        grid.dispatch({ type: 'fit', wide: 30, tall: 12 })
                        await settle()
                },
        }
}
