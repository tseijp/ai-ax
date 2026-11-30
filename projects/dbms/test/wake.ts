import * as Y from 'yjs'
import { createGrid } from 'ai-ax/client/db'
import { reached } from 'ai-ax/share'
import { test } from 'ai-ax/test'
import { textAt, widthsOf } from '@ai-ax/client-db-share'
import { createHost, envOf, install } from '@ai-ax/test-node-host'
import { createPeer } from '@ai-ax/test-node-peer'
import { DbServer } from '../src/server.tsx'

const t = test({}).start({ send: () => null, title: 'server が hibernate から戻った後も、接続したままの client の表示に操作が反映される' })
const pause = (ms: number) => t.pause(ms)
const near = new Y.Doc()
const env = envOf({ bucket: t.bucket('r2', 'db'), remote: () => ({ fetch: () => Promise.reject(new Error('none')) }) })
const made = (found: any) => Object.assign(found, { onRequest: (request: Request) => (request.method === 'POST' ? DbServer.prototype.onRequest.call(found, request) : new Response('', { status: 404 })) })
const host = createHost({ name: 'demo', make: (ctx: any) => made(new DbServer(ctx, env)), within: (job: () => any) => job() })
const post = (op: object) => host.request(new Request('http://demo/op', { method: 'POST', body: JSON.stringify(op) })).then((reply) => reply.json() as Promise<any>)
const send = (op: object) => post(op).then((out) => reached(near, out.at).then(() => (out.error ? Promise.reject(new Error(out.error)) : out.value)))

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
        return `page ${snap.page} cols ${snap.cols.length} rows ${snap.rows.length} cell ${JSON.stringify(textAt(snap, 0, 'a'))} width ${widthsOf(snap)[0]}`
}
const act = async (events: any[]) => {
        events.forEach((event) => grid.dispatch(event))
        await pause(300)
        return look()
}
const write = (text: string) => [{ type: 'pick', slot: 0, index: 0 }, { type: 'edit' }, { type: 'type', text, start: text.length, stop: text.length }, { type: 'commit', dx: 0, dy: 0 }]
const expect = (found: string, want: string, note: string) => t.check('expect', found === want, note, [found, want])
const sleep = async (isSynced: boolean) => {
        await post({ type: 'save' })
        host.sleep()
        void host.start()
        await pause(isSynced ? 300 : 0)
}

await expect(await act([{ type: 'page', page: 'p' }]), 'page p cols 2 rows 2 cell "1" width 4', 'hibernate の前の表示')
await sleep(true)
await expect(await act(write('x')), 'page p cols 2 rows 2 cell "x" width 4', '同期の後に cell を書くと反映される')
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

export default await t.done()
