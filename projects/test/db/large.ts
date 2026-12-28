import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as Y from 'yjs'
import { createDB, r2Store } from 'ai-ax/server/db'
import { worldOf } from '../sim.ts'

export const RULES: Record<string, string> = {
        open: '保存した database は、size に関わらず、reopen すると同じ内容になる',
        edit: 'reopen した後の編集と保存も、次に reopen した時に残る',
        fault: 'open、続きの read、保存のどの段階で storage の何回目の呼び出しが失敗しても、retry すれば最後に保存できた内容か、その後の内容になる',
        part: '大きい database は、一度に全体を read せず、続きは必要になった時に分割して read する',
}

const PARTS = 60

const FIRST = 2 ** 21

// @NOTE 最初の 1 回の read (2 MB) に収まる size、少し超える size、複数回に分かれる size
const SIZES = [10, 5000, 9000, 13000, 30000]

const WIDE = 24

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite.wasm')))

const LOOK = 'select count(*), sum(length("a")), min("a"), max("a"), (select "a" from "p" where "_id" = 1) from "p"'

const plain = JSON.stringify

// @NOTE 圧縮で縮まない文字列を、行番号だけから決定的に生成する
const textOf = (row: number) => {
        let seed = row + 1
        return Array.from({ length: WIDE }, () => (seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0).map((it) => it.toString(36)).join('')
}

// @NOTE node は 1 つの database を open した room。再度の boot が reopen で、object storage (framework の store) だけが残る
const createRoom = async (store: any) => {
        let db: any = null
        const run = (op: any) => db.run(op)
        const open = async () => {
                db = createDB({ wasm, store: r2Store(store.bucket, 'u'), doc: new Y.Doc() })
                await run({ type: 'open' })
        }
        const look = async () => (await run({ type: 'query', text: LOOK, params: [], names: {} }))[0]
        return {
                open,
                look,
                fill: ({ size }: any) => run({ type: 'import', page: 'p', names: ['a'], rows: Array.from({ length: size }, (_, at) => [textOf(at)]) }),
                edit: ({ text }: any) => run({ type: 'cell', page: 'p', row: 1, col: 'a', text }),
                save: () => run({ type: 'save' }),
                fail: ({ kind = '', nth = 1 }: any) => store.fail(kind, nth),
                async dump() {
                        const found = await look().catch((error: any) => [String(error.message)])
                        return { found, calls: store.calls(), bytes: Math.max(0, ...(await store.bucket.list()).objects.map(({ size }: any) => size)) }
                },
        }
}

const CASES = SIZES.flatMap((size) => ['open', 'look', 'save'].flatMap((at) => ['call', 'done', 'read', 'none'].map((kind) => ({ size, at, kind }))))

export const { world, start } = worldOf(RULES)

export const sim = ({ title }: { title: string }) => {
        let [region, made]: [any, number] = [null, 0]
        const t = start(title, { room: () => createRoom(t.store(`large${++made}`)) })
        const check = (axis: string, isKept: boolean, seen: any) => t.check(axis, isKept, undefined, seen)
        const played = async ({ size, at, kind }: (typeof CASES)[number], nth: number) => {
                const room = t.node('room', 'room')
                const say = async (form: string, input: any = {}) => (await room.feed({ form, input })).error
                await room.boot()
                for (const form of ['open', 'fill', 'save']) await say(form, { size })
                const saved = await room.dump()
                await say('fail')
                await say('open')
                const back = await room.dump()
                check('open', plain(back.found) === plain(saved.found) && back.found[0] === size, [size, back.found, saved.found])
                check('part', saved.bytes <= FIRST || back.calls > 1, [size, saved.bytes, back.calls])
                await say('edit', { text: 'mine' })
                const mine = await room.dump()
                if (at !== 'save') await say('save')
                // @NOTE 続きの read の失敗を確認するので、open しただけで続きを read していない room から開始する
                if (at === 'look') await say('open')
                await say('fail', { kind: kind === 'none' ? '' : kind, nth })
                const lost = await say(at)
                await say('fail')
                for (const form of lost ? ['open'] : ['save', 'open']) await say(form)
                const last = await room.dump()
                const wants = [mine, ...(at === 'save' && lost ? [saved] : [])].map(({ found }) => plain(found))
                check(lost ? 'fault' : 'edit', wants.includes(plain(last.found)), [size, at, kind, nth, lost, last.found])
                await room.kill()
                return !!lost
        }
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: 'calm', event: 'small', text: 'plain' }
                        for (const one of CASES.filter((_, at) => at % PARTS === seed % PARTS)) for (let nth = 1; (await played(one, nth)) && nth < 12; ) nth++
                },
                done: () => t.done(region),
        }
}
