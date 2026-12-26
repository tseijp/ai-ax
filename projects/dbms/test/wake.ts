import * as Y from 'yjs'
import { createGrid } from 'ai-ax/client/db'
import { reached } from 'ai-ax/share'
import { test } from 'ai-ax/test'
import { textAt } from '@ai-ax/client-db-executor-dom'
import { createHost, createPeer, envOf, install } from '@ai-ax/test-node'
import { DbServer } from '../src/server.tsx'

const t = test({}).start({ send: () => null, title: 'server が hibernate から戻った後も、接続したままの client の表示に操作が反映される' })
const pause = (ms: number) => t.pause(ms)
const near = new Y.Doc()
const env = envOf({ bucket: t.bucket('r2', 'db'), remote: () => ({ fetch: () => Promise.reject(new Error('none')) }) })
const made = (found: any) => Object.assign(found, { onRequest: (request: Request) => (request.method === 'POST' ? DbServer.prototype.onRequest.call(found, request) : new Response('', { status: 404 })) })
const host = createHost({ name: 'demo', make: (ctx: any) => made(new DbServer(ctx, env)), within: (job: () => any) => job() })
const post = (op: object) => host.request(new Request('http://demo/op', { method: 'POST', body: JSON.stringify(op) })).then((reply) => reply.json() as Promise<any>)
const send = (op: object) => post(op).then((out) => pause(0).then(() => reached(near, out.at)).then(() => (out.error ? Promise.reject(new Error(out.error)) : out.value)))

install()
t.tame()
void host.start()
const { webSocket } = (await host.request(new Request('http://demo/?_pk=me', { headers: { Upgrade: 'websocket' } }))) as any
webSocket.other.listen(
        (data: any) => host.message(webSocket.other, data),
        () => undefined,
)
createPeer(Y, near, webSocket, (job: () => any) => job())
await post({
        type: 'import',
        page: 'p',
        names: ['a', 'b'],
        rows: [
                ['1', '2'],
                ['3', '4'],
        ],
})
const grid = createGrid({ doc: near, id: 'me', send })
const look = () => {
        const snap: any = grid.snap()
        return `page ${snap.page} cols ${snap.cols.length} rows ${snap.rows.length} cell ${JSON.stringify(textAt(snap, 0, 'a'))} width ${snap.lefts[1]}`
}
const act = async (events: any[]) => {
        events.forEach((event) => grid.dispatch(event))
        await pause(300)
        return look()
}
const put = (text: string, dx: number) => [{ type: 'edit' }, { type: 'type', text, start: text.length, stop: text.length }, { type: 'commit', dx, dy: 0 }]
const write = (text: string) => [{ type: 'pick', slot: 0, index: 0 }, ...put(text, 0)]
const expect = (found: string, want: string, note: string) => t.check('expect', found === want, note, [found, want])
const turn = async (type: string) => {
        await send({ type, id: 'me' })
        await pause(300)
        return look()
}
const sleep = async (isSynced: boolean) => {
        await post({ type: 'save' })
        host.sleep()
        void host.start()
        await pause(isSynced ? 300 : 0)
}
const woken = async (events: any[]) => {
        await post({ type: 'save' })
        host.sleep()
        const done = act(events)
        void host.start()
        return done
}

await expect(await act([{ type: 'page', page: 'p' }]), 'page p cols 2 rows 2 cell "1" width 4', 'hibernate の前の表示')
await sleep(true)
await expect(await act(write('x')), 'page p cols 2 rows 2 cell "x" width 4', '同期の後に cell を書くと反映される')
await sleep(true)
await expect(await turn('undo'), 'page p cols 2 rows 2 cell "1" width 4', '眠る前の編集を、起きた後に元に戻せる')
await sleep(true)
await expect(await turn('redo'), 'page p cols 2 rows 2 cell "x" width 4', '眠る前に戻した編集を、起きた後にやり直せる')
await expect(await act([{ type: 'add', kind: 'row' }]), 'page p cols 2 rows 3 cell "x" width 4', '行の追加が反映される')
await expect(await act([{ type: 'add', kind: 'col' }]), 'page p cols 3 rows 3 cell "x" width 4', '列の追加が反映される')
await expect(
        await act([
                { type: 'drag', index: 0, width: 9 },
                { type: 'resize', index: 0 },
        ]),
        'page p cols 3 rows 3 cell "x" width 9',
        '列の幅の変更が反映される',
)
await sleep(false)
await expect(await act(write('y')), 'page p cols 3 rows 3 cell "y" width 9', '起こした操作そのものが cell の書き込みでも反映される')
await sleep(false)
await expect(
        await act([
                { type: 'pick', slot: 0, index: 2 },
                { type: 'remove', kind: 'col' },
        ]),
        'page p cols 2 rows 3 cell "y" width 9',
        '起こした操作そのものが列の削除でも反映される',
)
await woken([{ type: 'pick', slot: 3, index: 0 }, ...put('い', 1)])
await act(put('ろ', 0))
await expect(['a', 'b'].map((col) => textAt(grid.snap(), 3, col)).join(), 'い,ろ', '空き行に書いて起こした後、隣の cell への入力が同じ行に入る')
await post({ type: 'meta', key: 'k', value: '0' })
await act(write('z'))
await sleep(true)
await post({ type: 'meta', key: 'k', value: '1' })
await post({ type: 'meta', key: 'k', value: '0' })
await sleep(true)
await expect(await turn('undo'), 'page p cols 2 rows 4 cell "y" width 9', '保存の後に行って戻るだけの変更があっても、起きた後に元に戻せる')

export default await t.done()
