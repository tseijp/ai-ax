import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as Y from 'yjs'
import { createDraft, createPast } from '@ai-ax/client-db-executor-dom-touch'
import { COMPILER } from '@ai-ax/client-db-share'
import { createDB, memStore } from 'ai-ax/server/db'
import { worldOf } from '../sim.ts'

export const RULES: Record<string, string> = {
        same: '全員の画面と保存した文は、入力が終わると一致する',
        kept: '保存すると、追加した文字は 1 回だけ入り、削除した文字だけが消え、他の client の文字は変わらない',
        auto: '行頭の - や 1. の後の空白は list に、入力した URL は link になる',
        held: '他の client の変更を受信しても、保存前の自分の入力は残る',
        mine: 'undo は、自分が追加した文字と削除した文字だけを変更する',
        caret: '他の client の変更を受信しても、cursor の左の文字は変わらない',
        ink: '文字を選択せずに書式を指定すると、次に入力する文字に適用される',
        again: 'undo と同じ回数だけ redo すると、undo する前の文と装飾に戻る',
        back: '保存した順の逆に undo すると、最初の文と装飾に戻る',
}

const FLOW = ['type', 'type', 'type', 'type', 'auto', 'erase', 'mark', 'line', 'move', 'blur', 'undo', 'redo', 'agent', 'send', 'send', 'send', 'see', 'see', 'see', 'see', 'see']

const MARKS = [['bold', '1'], ['heading', 'title'], ['list', 'bullet'], ['color', '#f00']]

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite.wasm')))

const keyOf = ({ text, marks }: any) => JSON.stringify([text, ...marks.filter(([start, stop]: any) => start < stop).map((it: any) => JSON.stringify(it)).sort()])

const LETTER = '\u007f'

const LINK = 'https://a.b/c'

const lettersOf = (text: string) => [...text].filter((it) => it > LETTER).sort()

const common = (from: string, to: string) => [...from].filter((it) => it > LETTER && to.includes(it)).join('')

const lack = (from: string, to: string) => lettersOf(from).filter((it) => !to.includes(it))

export const { world, start } = worldOf(RULES)

// @NOTE node は同じ cell に入力する client (form は入力の方法) と、その先の database (form は受信した操作の種類)
export const sim = ({ title }: { title: string }) => {
        let [region, isSound, stir, post]: [any, boolean, (id: string, form: string) => any, (op: any) => any] = [null, true, () => null, () => null]
        const t = start(title, { person: (id) => ({ apply: ({ form }: any) => stir(id, form) }), database: () => ({ apply: ({ input }: any) => post(input) }) })
        const check = (axis: string, isKept: boolean, seen: () => any) => (isSound = t.check(axis, isKept, undefined, isKept || seen()) && isSound)
        const room = t.node('room', 'database')
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        const { below, pick } = t.rand(seed)
                        region = { seed, turns, use: ['pair', 'crowd'][seed % 2], event: ['calm', 'agent'][(seed >> 1) % 2], text: ['unique', 'common'][(seed >> 2) % 2] }
                        const db = createDB({ wasm, store: memStore(), doc: new Y.Doc() })
                        post = (op) => db.run(op)
                        await room.boot()
                        const isUnique = region.text === 'unique'
                        let [clock, nth] = [1, 0]
                        const order: string[] = []
                        const back = new Set<string>()
                        const touched = new Map<string, Set<string>>()
                        const touch = (one: string, letters: string[]) => letters.forEach((it) => touched.set(it, (touched.get(it) ?? new Set()).add(one)))
                        const letter = () => (isUnique ? String.fromCharCode(0x4e00 + nth++) : pick(['a', 'b', ' ', 'の']))
                        const word = () => Array.from({ length: 1 + below(4) }, letter).join('')
                        const read = async () => {
                                const [[text]] = (await db.run({ type: 'query', text: 'select a from p where _id = 1' } as any)) as any
                                const marks = await db.run({ type: 'query', text: `select "start", "stop", "name", "value" from _mark where "page" = 'p' and "row" = 1 order by "start", "name"` } as any)
                                return { text: text ?? '', marks } as any
                        }
                        const first = Array.from({ length: 1 + below(3) }, word).join('\n')
                        await db.run({ type: 'open' } as any)
                        await db.run({ type: 'import', id: 'none', page: 'p', names: ['a'], rows: [[first]] } as any)
                        const people = Array.from({ length: region.use === 'pair' ? 2 : 4 }, (_, at) => {
                                const given = { text: first, marks: [] as any[] }
                                return { id: `p${at}`, held: { ...given, start: 0, stop: 0 } as any, props: given, own: first, draft: createDraft(given), past: createPast(), isFocused: false, due: 0, out: [] as any[], inbox: [] as any[] }
                        })
                        type Person = (typeof people)[number]
                        const step = (one: Person, next: any) => {
                                one.past.push(one.held, clock)
                                Object.assign(one, { held: next, isFocused: true, due: clock + one.draft.wait(clock) })
                        }
                        const flush = (one: Person) => {
                                if (!one.isFocused || !one.draft.isDirty(one.held)) return
                                const [was, { text, marks }] = one.draft.send(one.held)
                                one.out.push({ type: 'cell', id: one.id, page: 'p', row: 1, col: 'a', text, marks, was })
                                one.own = text
                                one.past.settle()
                        }
                        const isDue = (one: Person) => one.isFocused && !one.draft.isSending() && one.draft.isDirty(one.held) && one.due <= clock
                        const typed = (one: Person, start: number, stop: number, more: string) => {
                                const { text, marks } = one.held
                                const next = text.slice(0, start) + more + text.slice(stop)
                                step(one, { text: next, marks: COMPILER.seen('shifted', null, { text, marks, next, at: start === stop ? start : undefined }), start: start + more.length, stop: start + more.length })
                                const isOn = ([, , name, value]: any) => {
                                        const near = one.held.marks.filter(([from, to, on]: any) => on === name && from < start + more.length && to > start)
                                        return value === '' ? !near.length : near.some(([from, to, , on]: any) => on === value && from <= start && to >= start + more.length)
                                }
                                const held = marks.filter(([from, to]: any) => from === to && from === start && start === stop)
                                if (more && held.length) check('ink', held.every(isOn), () => [text, marks, start, more, one.held])
                        }
                        const spread = async () => {
                                const found = await read()
                                people.forEach((it) => it.inbox.push(found))
                        }
                        const turned = (one: Person, side: number) => {
                                const was = one.held
                                const found = one.past.turn(side, was)
                                if (!found) return void (one.draft.isDirty(was) || one.out.push({ type: ['undo', 'redo'][side], id: one.id }))
                                Object.assign(one, { held: found, due: clock + one.draft.wait(clock) })
                        }
                        const sent = async (one: Person) => {
                                const op = one.out.shift()
                                if (!op) return
                                const old = await read()
                                const { error } = await room.feed({ form: op.type, input: op })
                                const next = await read()
                                const [was, now] = [old.text, next.text]
                                const moved = [...lack(was, now), ...lack(now, was)]
                                if (op.was && !error) {
                                        const [more, less] = [lack(op.text, op.was.text), lack(op.was.text, op.text)]
                                        const want = [...lettersOf(was).filter((it) => !less.includes(it)), ...more.filter((it) => !was.includes(it))].sort()
                                        touch(one.id, [...more, ...less])
                                        const isTwin = [was, op.was.text, op.text].some((it) => it.split(LINK).length > 2)
                                        const isPlain = !isTwin && common(was, op.was.text) === common(op.was.text, was) && !less.some((it) => back.has(it))
                                        if (isUnique && isPlain) check('kept', want.join('') === lettersOf(now).join(''), () => [was, op.was.text, op.text, now])
                                }
                                if (!op.was) order.push('')
                                if (op.was && !error && keyOf(old) !== keyOf(next)) order.push(op.id)
                                if (!op.was) lack(now, was).forEach((it) => back.add(it))
                                if (!op.was && isUnique) check('mine', moved.every((it) => touched.get(it)?.has(one.id)), () => [op, was, now, moved])
                                await spread()
                                if (op.was) one.inbox.push({ was: op.was, isKept: !error })
                        }
                        const came = (one: Person) => {
                                const { text, start } = one.held
                                const [more, less] = [lack(text, one.own), lack(one.own, text)]
                                const moved = one.draft.came(one.props)
                                if (moved) one.own = one.props.text
                                if (moved) one.past.moved(moved)
                                if (moved) one.held = { ...one.held, ...moved(one.held) }
                                const [left, now] = [text[start - 1], one.held.text[one.held.start - 1]]
                                if (isUnique) check('held', more.every((it) => one.held.text.split(it).length === 2) && less.every((it) => !one.held.text.includes(it)), () => [text, one.props, one.held, more, less])
                                if (isUnique && one.isFocused && left > LETTER && one.held.text.includes(left)) check('caret', left === now, () => [text, start, one.held, left, now])
                        }
                        const STEPS: Record<string, (one: Person) => any> = {
                                type: (one) => typed(one, one.held.start, one.held.stop, word()),
                                line: (one) => typed(one, one.held.start, one.held.start, '\n'),
                                auto: (one) => {
                                        const [head, key, name, value] = pick([['-', ' ', 'list', 'bullet'], ['1.', ' ', 'list', 'number'], [LINK, 'Enter', 'link', LINK]])
                                        const { text, start } = one.held
                                        typed(one, start, one.held.stop, start > 0 && text[start - 1] !== '\n' ? `\n${head}` : head)
                                        const at = one.held.start - head.length
                                        const { type, was, ...made } = COMPILER.seen('keyed', null, { ...one.held, key, shift: false, alt: false, meta: false }) ?? {}
                                        const isWorn = (made.marks ?? []).some(([from, to, on, worn]: any) => on === name && worn === value && from <= at && to > at)
                                        const isOn = one.held.marks.some(([from, to, on]: any) => on === name && from <= one.held.start && to > at)
                                        if (!isOn) check('auto', type === 'text' && isWorn && was.text.slice(at).startsWith(head + (key === 'Enter' ? '\n' : key)), () => [one.held, key, type, made, was])
                                        if (type === 'text') (step(one, was), step(one, made))
                                },
                                erase: (one) => typed(one, Math.max(0, one.held.start - 1 - below(3)), one.held.start, ''),
                                move: (one) => {
                                        const at = below(one.held.text.length + 1)
                                        one.held = { ...one.held, start: at, stop: Math.min(one.held.text.length, at + (below(3) ? 0 : below(4))) }
                                },
                                mark(one) {
                                        const [name, value] = pick(MARKS)
                                        step(one, { ...one.held, marks: COMPILER.seen('marked', null, { ...one.held, name, value }) })
                                },
                                blur(one) {
                                        flush(one)
                                        one.isFocused = false
                                        one.past.clear()
                                },
                                undo: (one) => one.isFocused && (seed >> 3) % 2 && turned(one, 0),
                                redo: (one) => one.isFocused && (seed >> 3) % 2 && turned(one, 1),
                                async agent() {
                                        if (region.event !== 'agent' || below(4)) return
                                        const [{ text }, more] = [await read(), word()]
                                        const at = below(text.length + 1)
                                        await db.run({ type: 'cell', id: 'ai', page: 'p', row: 1, col: 'a', text: text.slice(0, at) + more + text.slice(at) } as any)
                                        await spread()
                                },
                                send: (one) => sent(one),
                                see(one) {
                                        const next = one.inbox.shift()
                                        if (!next) return
                                        if (next.was) one.draft.done(next.was, next.isKept)
                                        else one.props = next
                                        if (next.was || !one.inbox[0]?.text || below(2)) came(one)
                                },
                        }
                        const settle = async () => {
                                people.forEach(STEPS.blur)
                                while (people.some((it) => it.out.length || it.inbox.length)) await STEPS[pick(['send', 'see'])](pick(people))
                        }
                        const judge = async (axis: string) => {
                                const found = await read()
                                const all = people.map((it) => (it.held.text === found.text && keyOf(it.held) === keyOf(found) ? '' : it.id)).filter(Boolean)
                                check('same', !all.length, () => [axis, all, found, people.map(({ held }) => [held.text, held.marks])])
                                return found
                        }
                        const nodes = Object.fromEntries(people.map(({ id }) => [id, t.node(id, 'person')]))
                        stir = (id, form) => STEPS[form](people.find((it) => it.id === id)!)
                        await Promise.all(Object.values(nodes).map((node) => node.boot()))
                        for (let turn = 0; turn < turns && isSound; turn++) {
                                const [name, one] = [pick(FLOW), pick(people)]
                                clock += below(500)
                                people.filter(isDue).forEach(flush)
                                const { error } = await nodes[one.id].feed({ form: name, input: {} })
                                if (error) throw new Error(`${one.id} ${name}: ${error}`)
                                t.note(`→ ${JSON.stringify([one.held.text, one.held.marks, one.held.start, one.held.stop, one.out.map((it: any) => [it.type, it.text, it.was?.text]), one.inbox.map((it: any) => it.text ?? 'done')])}`)
                        }
                        await settle()
                        const before = await judge('settled')
                        const undone: string[] = []
                        const isPlain = region.event === 'calm' && !order.includes('')
                        for (const id of order.reverse().map((it) => it || pick(people).id)) {
                                const isDone = !!(await room.feed({ form: 'undo', input: { type: 'undo', id } })).ok
                                if (isDone) undone.push(id)
                        }
                        await spread()
                        people.forEach((one) => ((one.props = one.inbox.pop()), (one.inbox = []), came(one)))
                        const found = await judge('back')
                        for (const id of undone.reverse()) await room.feed({ form: 'redo', input: { type: 'redo', id } })
                        const again = await read()
                        check('again', keyOf(again) === keyOf(before), () => [undone.length, before, again])
                        if (isPlain) check('back', keyOf(found) === keyOf({ text: first, marks: [] }), () => [first, found])
                },
                done: () => t.done(region),
        }
}
