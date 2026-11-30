import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as Y from 'yjs'
import { createGrid } from 'ai-ax/client/db'
import { createDb, memStore } from 'ai-ax/server/db'
import { clockOf, reached } from 'ai-ax/share'
import { test } from 'ai-ax/test'
import { widthsOf } from '@ai-ax/client-db-share'

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite-async.wasm')))
const t = test({}).start({ send: () => null, title: '操作の返事と view の更新がどちらの順で届いても、列の幅は 1 回で変わる' })
const pause = (ms: number) => t.pause(ms)

const valued = (out: any) => (out.error ? Promise.reject(new Error(out.error)) : out.value)

const early = (_: Y.Doc, post: (op: object) => Promise<any>) => (op: object) => post(op).then(valued)

const waiting = (doc: Y.Doc, post: (op: object) => Promise<any>) => (op: object) => post(op).then((out) => reached(doc, out.at).then(() => valued(out)))

const widths = async (wrap: typeof waiting, link: number, reply: number) => {
        const [far, near] = [new Y.Doc(), new Y.Doc()]
        const db = createDb({ wasm, store: memStore(), doc: far })
        const seen: number[] = []
        const post = (op: object) =>
                db
                        .run(op as any)
                        .then(
                                (value: any) => ({ value, at: clockOf(far) }),
                                (error: any) => ({ error: String(error?.message ?? error), at: clockOf(far) }),
                        )
                        .then((out: any) => pause(reply).then(() => out))
        let line: Promise<any> = Promise.resolve()
        far.on('update', (update: Uint8Array) => void (line = line.then(() => pause(link)).then(() => Y.applyUpdate(near, update))))
        await db.run({ type: 'open' })
        await db.run({ type: 'import', page: 'p', names: ['a', 'b'], rows: [['1', '2']] })
        const grid = createGrid({ doc: near, id: 'me', send: wrap(near, post) })
        const shown = () => widthsOf(grid.snap())[0]
        await pause(300)
        seen.push(shown())
        grid.subscribe(() => void (seen[seen.length - 1] !== shown() && seen.push(shown())))
        grid.dispatch({ type: 'drag', index: 0, width: 9 })
        grid.dispatch({ type: 'resize', index: 0 })
        await pause(400)
        return seen.join(' -> ')
}

const flicked = await widths(early, 3, 0)
await t.check('expect', flicked === '4 -> 9 -> 4 -> 9', '返事を受けた時点で決着とする送信は、返事が先に届くと幅が一度戻る', flicked)
for (const [link, reply] of [
        [3, 0],
        [0, 30],
]) {
        const seen = await widths(waiting, link, reply)
        await t.check('expect', seen === '4 -> 9', `doc が返事の clock に届くまで待つ送信は、link ${link}ms / 返事 ${reply}ms で幅が戻らない`, seen)
}

export default await t.done()
