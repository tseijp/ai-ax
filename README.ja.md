# ai-ax

<!--20261217-->

人と AI agent が同じ user として操作する web app を、Hono と Cloudflare の上に作るための library。

3 つの言葉がこの library を支えている。**statement** は 1 度だけ宣言する操作で、同じ宣言が browser の click handler にも、LLM が呼ぶ MCP tool にもなる。**tree** は両者が読み書きする、ただ 1 つの realtime な状態。**machine** は server か browser のどちらかが持つ、名前の付いた executor。statement は小さな program に compile され、それぞれの命令は、その machine を持つ側で実行される。

```text
        person                               AI agent
          │ click                               │ MCP tool call
          ▼                                     ▼
   ┌─────────────────── one statement ───────────────────┐
   │   compiled once into a program of machine calls     │
   └──────────────┬───────────────────────┬──────────────┘
                  ▼                       ▼
        machines in the browser    machines on the server
                  └────────── one tree ───┘
                     (synced to every screen)
```

## Why

AI agent は web site のもう 1 人の user になった。agent に browser とは別の 2 本目の経路を与えると、あらゆるものが 2 倍になる。操作が 2 組、認証の方法が 2 通り、同じ bug が 2 箇所。2 つの実装は少しずつずれていき、そのずれは後になって log の中で見つかる。

ai-ax は 2 つ目の実装をなくす。人と agent は同じ tree を読み、同じ statement を呼ぶ。だから操作の実装は 1 箇所で済み、agent のしていることは、起きているその場で人の画面に現れる。

2 人の user が本当に異なるのは認証だけ。LLM からの request は browser の session を運べないからだ。この隙間は署名付きの grant で埋める。人が prompt を送ったときに worker が grant を発行し、LLM は tool call のたびにそれを送り返し、署名と所有者の確認が済むまでは何も実行されない。

## What

### ループ

```mermaid
sequenceDiagram
    autonumber
    participant Browser
    participant Worker as Worker (hono(ai))
    participant DO as Durable Object (Server / yjs)
    participant Claude as Claude API

    Browser->>Worker: websocket /parties/v1/main (session cookie)
    Worker->>Worker: session gives sub, the adapter's getUser, own({ sub, path }) gives the room
    alt no session or no stored user
        Worker-->>Browser: 401 (a page request is redirected to login)
    else signed in
        Worker->>DO: forward, alias rewritten to the owned room
        DO->>DO: on start, run the open statement when one is declared
        DO-->>Browser: yjs sync (tree = screen)
    end

    Browser->>DO: a statement whose next instruction belongs to the server
    DO->>DO: run the server machines, write the tree
    DO-->>Browser: yjs sync and the result

    Browser->>Worker: POST to a hook { prompt } (session cookie)
    Worker->>Worker: mint a grant jwt { sub, path }
    Worker->>Claude: messages + mcp_servers { url: /api/mcp, authorization_token: grant }
    loop every tool call
        Claude->>Worker: POST /api/mcp (Bearer grant)
        Worker->>Worker: verify the signature, getUser, own() gives the room
        Worker->>DO: { name, input }
        DO->>DO: run the same statement the screen calls
        DO-->>Browser: yjs sync (the agent's move appears on screen)
        DO-->>Claude: tool result
    end
    Claude-->>Worker: streamed reply
    Worker-->>Browser: text stream
    DO->>DO: after the last change, run the save statement when one is declared
```

### Statement, tree, machine

`x(state, config)` は `ai` object を返す。`.machine(name, side)` は executor に名前を付け、server と browser のどちらが持つかを決める。`.prepare(name, description, shape, build)` は statement を宣言する。`shape` は入力の zod shape で、`build` は命令の列を返す。命令は machine の呼び出し (`q.math(...)`)、tree への書き込み (`q.set`)、値 (`q.say`)、制御の流れのいずれかで、値は register (`q.into`、`q.reg`) を通って命令の間を移る。description は LLM が読むもの。空の description で prepare した statement は呼び出せるままだが、tool としては提示されない。

下の file は Node でそのまま動く。server と browser を 1 つの process の中に置き、yjs の update を両者の間で手渡ししている。実際の deploy と違うのはこの 1 点だけ。

```ts
import * as Y from 'yjs'
import { z } from 'zod'
import { x } from 'ai-ax'

const ai = x({ count: 0 }, { name: 'counter' })
        .machine('math', 'server')
        .machine('toast', 'client')
        .prepare('add', 'Add a number to count and show the result', { by: z.number() }, (q, $) => [
                q.into(q.math({ a: q.get('count'), b: $.by }), 1),
                q.set('count', q.reg('1')),
                q.toast({ text: q.reg('1') }),
                q.say(q.reg('1')),
        ])

const [serverDoc, clientDoc] = [new Y.Doc(), new Y.Doc()]
serverDoc.on('update', (update, origin) => origin !== 'net' && Y.applyUpdate(clientDoc, update, 'net'))
clientDoc.on('update', (update, origin) => origin !== 'net' && Y.applyUpdate(serverDoc, update, 'net'))

const server = ai.node({ doc: serverDoc, side: 'server', id: 'server' })
const client = ai.node({ doc: clientDoc, side: 'client' })
server.attach('math', ({ a, b }) => (a ?? 0) + b)
client.attach('toast', ({ text }) => console.log('toast in the browser:', text))

console.log('tools ', JSON.stringify(ai.tools().map(({ name, description }) => ({ name, description }))))
console.log('hops  ', ai.cost('add'))
console.log('client', await client.call('add', { by: 2 }))
console.log('server', await server.call('add', { by: 40 }))
console.log('tree  ', client.get('count'), server.get('count'))
```

```text
tools  [{"name":"add","description":"Add a number to count and show the result"}]
hops   2
toast in the browser: 2
client 2
toast in the browser: 42
server 42
tree   42 42
```

browser からの呼び出しも server からの呼び出しも、同じ値を返し、同じ toast を出し、同じ tree を残す。どちらも同じ program を実行したからだ。次の step が反対側のものであれば、program の残りが共有 doc の上を通ってそちらへ渡り、結果が戻ってくる。statement が何回またぐかは `ai.cost(name)` でわかる。

```text
 browser                              server
 ai.add({ by: 2 })
   │ the first step belongs to the server
   ├────── the program ──────────────▶ math · set count
   │                                   the next step belongs to the browser
   ◀────── the rest ───────────────── │
 toast · say                           │
   └────── 2 ────────────────────────▶ └────── 2 ──▶ the caller
```

statement は server で実行されている間、自分が使う server の machine をすべて lock する。そのため、machine を共有する 2 つの statement が server の上で interleave することはない。2 つの browser から呼ばれた場合でも、browser と agent から呼ばれた場合でも同じ。

tree は `ai` の普通の property として読み書きする (`ai.count`、`ai.count = 3`)。書き込みは、接続中のすべての browser と、agent の次の観測に反映される。tree は、接続中の browser と Durable Object の memory に保持される。その両方より長く残したいものは、`save` という名前の statement が書き出し、`open` という名前の statement が復元する。この 2 つは、宣言されていれば server が自分で実行する。`open` は起動時に 1 回、`save` は最後の変更から 2.8 秒後、変更が続いている間も少なくとも 28 秒ごと。

### 誰が入れるか

すべての request は、ただ 1 つの関数 `own({ env, sub, path })` によって room へ解決される。この関数は、その user がその path で所有する room を答え、空の答えは拒否を意味する。credential は 2 種類あり、どちらも `AUTH_SECRET` で署名される。

| 経路                       | credential                   | 発行する側                                    | 確認する側                                                                 |
| -------------------------- | ---------------------------- | --------------------------------------------- | -------------------------------------------------------------------------- |
| Browser から Worker        | session cookie (Auth.js jwt) | `/api/auth` (既定は Google)                   | session、続いて adapter の `getUser`                                       |
| LLM から Worker (MCP)      | grant jwt `{ sub, path }`    | hook の中の `mint(path)`、prompt ごとに 1 回  | tool call のたびに、署名、`getUser`、`own`                                 |
| Worker から Durable Object | secret から導いた header     | worker                                        | Durable Object。それ以外の場合は allow list にある statement だけを実行する |

browser はいつも別名の room `main` に接続し、worker がそれを所有する room へ書き換える。だから client が本当の room 名を選ぶことはない。LLM は grant の内容を選べず、書き換えれば署名の検証に失敗する。

## How

### Entry

| entry             | 主な export                                              | 動く場所                |
| ----------------- | -------------------------------------------------------- | ----------------------- |
| `ai-ax`           | `x`                                                      | どこでも                |
| `ai-ax/client`    | `client`, `hydrate`, `leave`                             | browser                 |
| `ai-ax/client/ui` | `connect`, `useSnap`, `Chat`, `Layout`, `Excel`, `Form`, `Plan`, `Slide` | browser (React) |
| `ai-ax/client/db` | `createGrid`, `useGrid`, `Sheet`                         | browser (React)         |
| `ai-ax/hono`      | `hono`, `userSub`                                        | Worker                  |
| `ai-ax/server`    | `Server`, `configure`                                    | Durable Object          |
| `ai-ax/server/db` | `createDB`, `r2Store`, `memStore`                        | Durable Object、Node    |
| `ai-ax/server/ui` | `createR2`, `r2Files`, `memFiles`                     | Durable Object          |
| `ai-ax/server/ai` | `createAI`                                               | Worker、Durable Object  |
| `ai-ax/test`      | `test`, `database`, `service`                            | Node                    |
| `ai-ax/chore`     | `register`, `run`                                        | Node                    |
| `ai-ax/share`     | 両側が合意する定数 (path、名前)                          | どこでも                |

### Cloudflare での配線

file は 3 つで足りる。1 つ目は browser と worker の両方に bundle されるので、宣言だけを置く。machine が server で何をするかは Durable Object の class が与え、browser の bundle には決して入らない。

```ts
// prepare.ts
import { x } from 'ai-ax'
import { z } from 'zod'

export default x({ count: 0 }, { name: 'counter' })
        .machine('math', 'server')
        .prepare('add', 'Add a number to count', { by: z.number() }, (q, $) => [q.into(q.math({ a: q.get('count'), b: $.by }), 1), q.set('count', q.reg('1')), q.say(q.reg('1'))])
```

```ts
// index.ts (worker and Durable Object)
import { Hono } from 'hono'
import { hono } from 'ai-ax/hono'
import { Server } from 'ai-ax/server'
import ai from './prepare'

export default new Hono().use('*', hono(ai, { own: ({ sub }) => sub }))

export class Room extends Server {
        ai = ai
        devices() {
                return { math: ({ a, b }) => (a ?? 0) + b }
        }
}
```

```tsx
// client.tsx (browser)
import { client } from 'ai-ax/client'
import { connect, useSnap } from 'ai-ax/client/ui'
import ai from './prepare'

connect(client(ai))

export const App = () => {
        const { count } = useSnap()
        return <button onClick={() => ai.add({ by: 1 })}>{count}</button>
}
```

worker は、export した class を指す `v1` という名前の Durable Object binding を必要とし、環境には `AUTH_SECRET` と OAuth client の credential が要る。`hono(ai, config)` は `/api/auth/*`、MCP の endpoint、`/parties/*` 配下の websocket、hook を受け持つ。それ以外の request は、session が保存済みの user に解決できたときに限って、app 自身の route へ通す。匿名の page request は login page へ redirect され、それ以外の匿名の request には 401 が返る。

| key       | 既定値                               | 意味                                                                 |
| --------- | ------------------------------------ | -------------------------------------------------------------------- |
| own       | user id                              | `({ env, sub, path }) => room`。空文字列は拒否                       |
| adapter   | なし                                 | `(env) => Auth.js adapter`。その `getUser` がすべての request の関門になる |
| hooks     | なし                                 | `{ path, run(c, tools), isOpen }[]`。`tools` から `sub`、`own`、`mint`、`call`、`url` が得られる |
| open      | なし                                 | `(c) => boolean`。session の無い request を通す                      |
| login     | Auth.js の sign-in page              | `(c) => url`。匿名の page request の redirect 先                     |
| providers | Google                               | Auth.js の provider                                                  |
| secret    | `env.AUTH_SECRET`                    | `(env) => string`。session と grant に署名する                       |
| domain    | なし                                 | `(env) => string`。session cookie を共有する host の末尾             |
| host      | request の host                      | `(env) => string`。LLM が MCP の endpoint に接続するための公開 host  |
| endpoint  | `/api/mcp`                           | MCP の endpoint の path                                              |
| binding   | `v1`                                 | Durable Object binding の名前                                        |
| maxAge    | `3600`                               | grant の有効期間 (秒)                                                |
| salt      | `authjs.mcp-token.` + name           | app ごとの grant を分ける                                            |
| name, version | `x` に渡した name、`1.0.0`       | MCP server の名前と version                                          |

hook は、app が LLM と話す場所。`tools.mint(path)` は grant を、`tools.url` は公開された MCP の address を返し、その 2 つを MCP server として Claude API に渡す。`ai-ax/server/ai` の `createAI()` がその呼び出しを行い、返答を text として stream で返す。

## エッジレプリカ database

`ai-ax/server/db` は、room の Durable Object の中で動き、page を object storage に置く SQLite database。1 つの room が 1 つの database で、object storage にある object が唯一の永続的な copy になる。browser は、自分が見ている行を tree を通して受け取る。

```text
 Durable Object (memory)                      object storage
 ┌───────────────────────┐   save: 1 PUT     ┌───────────────────────────┐
 │ SQLite                │ ────────────────▶ │ 0  image  (pages, packed) │
 │ pages loaded so far   │                   │ 1  patch  (changed pages) │
 │ changed pages         │ ◀──────────────── └───────────────────────────┘
 └───────────────────────┘   start: 1-2 GET, later pages on demand
```

すべての操作は、`run` に渡す型付きの値。保存は 1 回の条件付き PUT で、読んだときの tag を添える。そのため、最新の保存を見ていない writer は、上書きする代わりに拒否される。database が小さいうちは image 全体を書き直す。大きくなってからは、image に畳み込まれるまでの間、変わった page だけを patch として書く。起動時には各 object の先頭だけを読み、まだ memory に無い page は、query が初めて必要としたときに取りに行く。

下の file は Node で動く。`memStore()` は bucket の代役で、Cloudflare の上で使うのは `r2Store(bucket, prefix)`。

```ts
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as Y from 'yjs'
import { createDB, memStore } from 'ai-ax/server/db'

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite.wasm')))
const store = memStore()
const open = async () => {
        const db = createDB({ wasm, store, doc: new Y.Doc() })
        await db.run({ type: 'open' })
        return db
}

const first = await open()
await first.run({ type: 'import', page: 'tasks', names: ['title', 'done'], rows: [['write the readme', '0'], ['ship it', '0']] })
await first.run({ type: 'cell', id: 'me', page: 'tasks', row: 1, col: 'done', text: '1', marks: [] })
await first.run({ type: 'save' })
console.log('objects ', Object.entries(store.dump()).map(([key, part]) => `${key}: ${part.bytes.length} B`).join(', '))

const second = await open()
console.log('reopened', JSON.stringify(await second.run({ type: 'sql', text: 'select "title", "done" from "tasks"' })))

await second.run({ type: 'cell', id: 'me', page: 'tasks', row: 2, col: 'done', text: '1', marks: [] })
await second.run({ type: 'save' })
await first.run({ type: 'cell', id: 'me', page: 'tasks', row: 2, col: 'title', text: 'stale write', marks: [] })
console.log('stale   ', await first.run({ type: 'save' }).then(() => 'saved', (error) => error.message))
```

```text
objects  0: 586 B
reopened [["title","done"],["write the readme","1"],["ship it","0"]]
stale    store conflict
```

2 つ目の instance は、保存された object だけから起動し、編集を見ることができた。2 つ目の保存を読んでいなかった 1 つ目の instance は拒否された。

以下は、次に述べる simulation の 100 seed で観測した回数。database の起動は、小さいうちは GET 1 回、大きくなってからは 2 回で、schema 自体が大きくなったときにはもう 1 回かかった。保存は多くても PUT 1 回で、何も変わっていない保存では 1 回も PUT しなかった。PUT 1 回を GET 12.5 回分と数えると、合計は、毎回 file 全体を保存して読み込んだ場合にかかる量の 0.997 倍になった。

## Deterministic simulation

`ai-ax/test` は、mock の object store と virtual clock の上で、fault を inject しながら system を動かし、それが正しかったかどうかを判定する。library の他の部分には依存しない。world は、そこにいる node の種類で記述され、node は、起動でき、入力を受け取れ、保存でき、自分の内容を出力できるものなら何でもよい。

```text
            the same inputs
     ┌───────────┼────────────────┐
     ▼           ▼                ▼
   node         twin            probe
 faults,      no faults      a fresh boot from
 crashes,                    a copy of the store
 rivals
     └── equal results? ──┘       │
     └── equal to what the store alone gives back? ──┘
```

seed が scenario を決める。node がどう使われるか (1 人の user、同時に複数、長い間隔、大きな入力)、どの event が襲うか (保存中の crash、失敗する request、2 人目の writer、再起動)、そして入力の大きさ。同じ seed からはいつも同じ step が生まれ、手書きの scenario も、生成されたものと同じ step を使う。

下の file は Node で動く。まず生成された scenario を 1 つ database に対して実行し、次に、node の crash で保存が失われる手書きの scenario を実行し、最後に app 全体を動かす。mock の Durable Object の上で実際の `Server` class を動かし、browser を 2 つ接続したものだ。

```ts
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { z } from 'zod'
import { x } from 'ai-ax'
import { register } from 'ai-ax/chore'
import * as product from 'ai-ax/server/db'
import { database, service } from 'ai-ax/test'

register()

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite.wasm')))
const passed = (report) => JSON.stringify(Object.fromEntries(Object.keys(report.axes).map((axis) => [axis, `${report.axes[axis].pass}/${report.axes[axis].pass + report.axes[axis].fail}`])))
const db = database({ ...product, wasm })

const seeded = db.sim({ title: 'seed 7' })
const region = await seeded.explore({ seed: 7, turns: 12 })
console.log('seed 7 ', region.use, region.event, passed(await seeded.done()))

const t = db.sim({ title: 'the save is lost while the node dies' })
const node = t.node('do1', 'do')
await node.boot()
await node.feed({ form: 'import', input: { page: 'tasks', names: ['title'], rows: [['a'], ['b']] } })
await node.flush()
await node.feed({ form: 'import', input: { page: 'tasks', names: ['title'], rows: [['c']] } })
await t.hold('main', 'put')
await node.flushing()
await node.kill()
await t.release('lose')
await node.boot()
await node.audit()
console.log('crash  ', passed(await t.done()))

const { Server } = await import('ai-ax/server')
const ai = x({ count: 0 }, { name: 'counter' })
        .machine('math', 'server')
        .prepare('add', 'Add a number to count', { by: z.number() }, (q, $) => [q.into(q.math({ a: q.get('count'), b: $.by }), 1), q.set('count', q.reg('1')), q.say(q.reg('1'))])

class Room extends Server {
        ai = ai
        devices() {
                return { math: ({ a, b }) => (a ?? 0) + b }
        }
}

const s = service({ ai, Server: Room }).sim({ title: 'two browsers and one room' })
const room = s.node('server1', 'server')
const alice = s.node('client1', 'client')
const bob = s.node('client2', 'client')
await room.boot()
await alice.boot()
await bob.boot()
await alice.feed({ form: 'add', input: { by: 2 } })
await bob.feed({ form: 'add', input: { by: 40 } })
await room.kill()
await room.boot()
await room.feed({ form: 'add', input: { by: 1 } })
await room.audit()
await alice.audit()
await bob.audit()
console.log('service', passed(await s.done()))
```

```text
seed 7  bulk crash {"available":"13/13","count":"27/27","replay":"5/5","compile":"4/4","robust":"5/5","writer":"1/1","intact":"2/2","durable":"1/1"}
crash   {"available":"6/6","count":"10/10","replay":"3/3","compile":"2/2","robust":"3/3","writer":"1/1","intact":"2/2","durable":"1/1"}
service {"available":"7/7","count":"8/8","compile":"3/3","robust":"3/3","replay":"6/6","atomic":"1/1","intact":"3/3"}
```

`ai-ax/chore` の `register()` は、worker 向けに書かれた code を Node が import できるようにする。3 つ目の部分が、deploy されるのと同じ class を使えるのはこのため。report は、axis ごとに、通った検査の数を数える。

| axis      | 検査する内容                                                                                 |
| --------- | -------------------------------------------------------------------------------------------- |
| compile   | 同じ入力は同じ byte 列に compile される                                                      |
| replay    | node は twin と同じ答えを返し、store を一度も使わなかった instance と同じ内容を持つ          |
| durable   | 保存の後に store の copy から起動した node は、その保存の時点の内容と一致する                |
| atomic    | crash や拒否された入力の後、内容は前の状態か後の状態のどちらかで、その中間にはならない       |
| writer    | 他の node の保存を読んでいない node は、それを上書きできない                                 |
| intact    | store の copy から起動でき、database の整合性の検査に成功する                                |
| robust    | 内部の例外の message を caller に返さない                                                    |
| available | 障害を注入していないとき、呼び出しは解決する                                                 |
| count     | 宣言した GET と PUT の上限が守られ、変更の無い保存は PUT しない                              |
