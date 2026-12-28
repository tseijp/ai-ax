# ai-ax

<!--20261217-->

Hono + Cloudflare のための AI Agent Experience (AI/AX) library。

ai-ax は、web app を人が使う体験と、同じ app を AI agent が使う体験を、1 つの interface として作る。操作は **statement** として 1 度だけ書き、人と agent は 1 つの **tree** を読み書きし、すべての副作用は名前の付いた **machine** の上で実行する。この 3 つの言葉が library のすべて。

```text
   person (browser)                              agent (Claude API)
        │ click                                        │ MCP tool call
        ▼                                              ▼
  ai.add({ by: 2 })      ─── one statement ───     add { by: 2 }
        │                                              │
        └────────────────►  one tree (yjs)  ◄──────────┘
                     machines run where they live
              server: math, db, drive …   client: toast, chat …
```

## Why

AI agent は web site のもう 1 人の user になった。agent に browser とは別の 2 本目の経路を与えると、あらゆるものが 2 倍になる。操作の interface が 2 組、権限の確認が 2 通り、bug も 2 組になり、2 つの実装は少しずつずれていく。

ai-ax は 2 つ目の実装をなくす。1 度だけ宣言した statement は、UI が呼ぶ関数にも、agent が呼ぶ MCP tool にもなり、どちらの呼び出しも、compile 済みの同じ program を同じ state に対して実行する。agent の操作は実行中に人の画面へ表示され、人の操作は agent が次に読む内容になる。

2 人の user が本当に異なるのは認証だけ。Claude API からの request は browser の session を送れないからだ。ai-ax はこの違いを署名付きの grant で解決する。grant は人が prompt を送ったときに発行し、tool call のたびに検証する。

## What

### 1 つの statement

`x(state, config)` は `ai` object を返す。`.machine(name, side)` は executor の名前と、server と client のどちらが持つかを決め、`.prepare(name, description, input, build)` は statement を宣言する。`build` は命令の列を返す callback で、宣言した時点では何も実行しない。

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

console.log(JSON.stringify(ai.tools().map(({ name, description }) => ({ name, description }))))
console.log(ai.cost('add'))
console.log(await client.call('add', { by: 2 }))
console.log(await server.call('add', { by: 40 }))
console.log(client.get('count'), server.get('count'))
for (const row of ai.explain('add')) console.log(JSON.stringify(row))
```

この file は、`ai-ax`、`yjs`、`zod` を install した Node でそのまま動く。2 つの doc は browser と Durable Object の mock で、2 行の `on('update')` は websocket の mock になる。出力は次の通り。

```text
[{"name":"add","description":"Add a number to count and show the result"}]
2
toast in the browser: 2
2
toast in the browser: 42
42
42 42
[0,"bind",0,0,126,{"by":null},0]
[1,"go",0,0,0,["server",[1,126]],1]
[2,"hold",0,0,-1,["math"],1]
[3,"get",0,0,125,["count"],0]
[4,"dev",0,0,1,["math",{"a":{"$get":"count"},"b":{"$":"by"}}],1]
[5,"set",0,0,0,["count",{"$reg":"1"}],0]
[6,"go",0,0,0,["client",[1]],2]
[7,"dev",0,0,0,["toast",{"text":{"$reg":"1"}}],2]
[8,"say",0,0,0,{"$reg":"1"},0]
```

1 行目は agent が受け取る tool の一覧。client からの呼び出しと server からの呼び出しは、同じ 9 個の命令を実行する。最後の列は実行する側 (1 = server、2 = client、0 = program がその時点で動いている側) で、`go` は、次の命令を持つ側へ、共有 doc を通して program を移す。移した回数は `ai.cost('add')` でわかる。`bind`、`go`、`hold`、`get` は compiler が挿入する命令で、server で実行する区間は自分が使う machine を lock するため、同じ machine を使う 2 つの statement が interleave することはない。

| 命令 | 意味 |
| --- | --- |
| `q.<machine>(payload)` | machine を、それを持つ側で呼び出す |
| `q.set(key, value)` `q.del(key)` `q.wipe(prefix)` | tree に write する |
| `q.get(key)` | tree の値を read して引数にする |
| `q.dump(prefixes)` `q.load(json)` | tree を JSON として取り出す、JSON の entry を tree に入れる |
| `q.into(instruction, n)` `q.reg('n.path')` `q.acc(path)` | 結果を register `n` に保持する、register を read する、直前の結果を read する |
| `q.when(condition, label)` `q.unless(label)` `q.jump(label)` `q.label(name)` | 条件が成り立つときだけ続ける、直前の結果が空なら飛ばす、jump する、label を付ける |
| `q.call(name, input)` | 別の statement を実行する |
| `q.say(value)` | statement の戻り値 |
| `$.field` | 検証済みの入力の field |

### 1 つの tree

共有する state はすべて 1 つの yjs map にある。`ai.count` で read し、`ai.count = 3` で write する。`ai.subscribe(fn)` と `ai.snap()` は React の `useSyncExternalStore` が受け取る 2 つの関数で、`ai-ax/client/ui` の `connect(ai)` と `useSnap()` も同じ 2 つを使う。tree は、人にとっては画面、agent にとっては観測になる。agent に画面を読ませるときは、`(q) => [q.dump([''])]` のような statement を宣言するのが普通。

tree は、接続中の browser と Durable Object の memory が持つ。その両方より長く残す内容は、`save` という名前の statement が write し、`open` という名前の statement が read する。server は `save` を、変更がしばらく止まった後と最後の browser が切断したときに実行し、`open` を起動時に実行する。どちらも app が宣言する普通の statement。

### Machine

tree の外に作用するのは machine だけ。server の machine は app の `Server` subclass の `machines()` が返すため、その code は browser の bundle に入らない。client の machine は browser で `ai.attach(name, handler)` を呼んで登録する。そのため agent の tool call は、接続中の browser に dialog を開き、人がしたことを戻り値として受け取れる。

### ループ

```mermaid
sequenceDiagram
    autonumber
    participant Browser
    participant Worker as Worker (hono(ai))
    participant DO as Durable Object (Server / yjs)
    participant Claude as Claude API

    Browser->>Worker: websocket /parties/v1/main (session cookie)
    Worker->>Worker: session → user, own({ sub, path }) → room
    alt no session or no stored user
        Worker-->>Browser: 401 (a page request is redirected to sign in)
    else signed in
        Worker->>DO: forward, alias rewritten to the owned room
        DO->>DO: on start, run the open statement
        DO-->>Browser: yjs sync (tree = screen)
    end

    Browser->>DO: statement over the doc
    DO->>DO: run the server instructions on their machines
    DO-->>Browser: result and tree over the doc

    Browser->>Worker: POST a hook path { prompt } (session cookie)
    Worker->>Worker: hook mints a grant { sub, path }
    Worker->>Claude: messages + MCP server { url, authorization_token: grant }
    loop every tool call
        Claude->>Worker: POST /api/mcp (Bearer grant)
        Worker->>Worker: verify the signature, the user, own() → room
        Worker->>DO: { name, input }
        DO->>DO: run the same statement the UI calls
        DO-->>Browser: yjs sync (the agent's move appears on screen)
        DO-->>Claude: tool result
    end
    Claude-->>Worker: streamed reply
    Worker-->>Browser: stream
    DO->>DO: after a quiet period, run the save statement
```

### 誰が入れるか

すべての request は、ただ 1 つの関数 `own` によって room へ解決される。`own` は `{ env, sub, path }` を受け取り、その user がその path で所有する room を返す。空文字列は拒否を意味する。browser はいつも別名の room `main` に接続し、worker がそれを所有する room へ書き換えるので、client が実際の room 名を選ぶことはない。

| 経路 | credential | 発行する側 | 確認する側 |
| --- | --- | --- | --- |
| Browser → Worker | session cookie (Auth.js jwt) | `/api/auth` | session。adapter を渡した場合は、続いて adapter の `getUser` |
| Claude → Worker | grant jwt `{ sub, path }` | hook の中の `mint(path)`、prompt ごとに 1 回 | tool call のたびに、署名、`getUser`、`own` の順 |
| Worker → Durable Object | secret から導出した header | worker | Durable Object。この header が無い場合は `allow` にある statement だけを実行する |

## How

| entry | 主な export | 動く場所 |
| --- | --- | --- |
| `ai-ax` | `x` | どこでも |
| `ai-ax/hono` | `hono`, `userSub`, `configure` | worker |
| `ai-ax/server` | `Server`, `configure` | Durable Object |
| `ai-ax/client` | `client`, `createLine`, `hydrate`, `leave` | browser |
| `ai-ax/client/ui` | `Slide`, `slide`, `Form`, `form`, `Paper`, `printOut`, `connect`, `useSnap`, `atom` | browser (React) |
| `ai-ax/client/ai` | `Chat`, `chat`, `MODELS` | browser (React) |
| `ai-ax/client/r2` | `Layout`, `Left`, `Main`, `Tree`, `Preview`, `drive` | browser (React) |
| `ai-ax/client/db` | `createGrid`, `useGrid`, `Sheet` | browser (React) |
| `ai-ax/server/db` | `createDB`, `r2Store`, `memStore`, `r2Form`, `listing` | Durable Object、Node |
| `ai-ax/server/r2` | `createR2`, `r2Files`, `r2Assets`, `r2Site`, `serve`, `listing` | worker、Durable Object、Node |
| `ai-ax/server/ui` | `createUI` | Durable Object、Node |
| `ai-ax/server/ai` | `createAI`, `listing` | worker、Durable Object |
| `ai-ax/test` | `test`, `service` | Node |
| `ai-ax/chore` | `sync`, `syncApp`, `structure`, `statements` | Node (この repository の中) |
| `ai-ax/share` | server と client の両方が使う path と名前 (`LLM_PATH`, `STORAGE_PATH`, `ALIAS`, `BINDING`) | どこでも |

### Cloudflare での構成

statement は、server と client の両方が import する file に書く。

```ts
// prepare.ts
import { x } from 'ai-ax'
import { z } from 'zod'

export default x({ count: 0 }, { name: 'counter' })
        .machine('math', 'server')
        .prepare('get_tree', 'Return the whole tree', (q) => [q.dump([''])])
        .prepare('add', 'Add a number to count', { by: z.number() }, (q, $) => [q.into(q.math({ a: q.get('count'), b: $.by }), 1), q.set('count', q.reg('1')), q.say(q.reg('1'))])
```

worker の file は、Hono の app と Durable Object の class を export する。この class を、worker の設定で `v1` という名前に bind する。

```ts
// index.ts
import { authHandler } from '@hono/auth-js'
import { Hono } from 'hono'
import { hono } from 'ai-ax/hono'
import { Server } from 'ai-ax/server'
import ai from './prepare'

export default new Hono().use('*', hono(ai, { own: ({ sub }) => sub })).use('/api/auth/*', authHandler())

export class PartyServer extends Server {
        ai = ai
        machines() {
                return { math: ({ a, b }) => (a ?? 0) + b }
        }
}
```

browser は 1 度だけ接続し、tree から render する。

```tsx
// client.tsx
import { createRoot } from 'react-dom/client'
import { client } from 'ai-ax/client'
import { connect, useSnap } from 'ai-ax/client/ui'
import ai from './prepare'

const App = () => <button onClick={() => void ai.add({ by: 1 })}>{useSnap().count ?? 0}</button>

connect(ai)
client(ai)
createRoot(document.getElementById('root')!).render(<App />)
```

環境変数には `AUTH_SECRET` と、`/api/auth` で終わる site の公開 address を入れた `AUTH_URL` が要る。既定の Google provider を使う場合は `GOOGLE_CLIENT_ID` と `GOOGLE_CLIENT_SECRET` も要る。`hono(ai, config)` は次の key を受け取る。

| key | 既定値 | 意味 |
| --- | --- | --- |
| `own` | user id | `({ env, sub, path }) => room`。空文字列は拒否 |
| `hooks` | なし | `{ path, isOpen?, run(c, tools) }[]`。`tools` は `{ sub, url, own, mint, call }` で、`isOpen` は sign-in の確認を省く |
| `open` | なし | `(c) => boolean`。session の無い request を通す |
| `login` | Auth.js の sign-in page | `(c) => url`。匿名の page request の redirect 先 |
| `adapter` | なし | `(env) => Adapter`。渡した場合は、request のたびに `getUser` が user を見つける必要がある |
| `providers` | Google | Auth.js の provider |
| `secret` | `env.AUTH_SECRET` | `(env) => string`。session と grant に署名する |
| `domain` | なし | `(env) => string`。複数の site が session cookie を共有するための、host の共通の末尾 |
| `host` | request の host | `(env) => string`。Claude API が MCP endpoint に接続するための公開 host |
| `endpoint` | `/api/mcp` | MCP endpoint の path |
| `binding` | `v1` | Durable Object binding の名前 |
| `name` | `x()` に渡した name | MCP server の名前 |
| `version` | `1.0.0` | MCP server の version |
| `salt` | `authjs.mcp-token.<name>` | service ごとに grant を分ける |
| `maxAge` | `3600` | grant の有効期間 (秒) |

chat の route は hook として書く。hook は `mint` と `url` を受け取り、Claude API の key と一緒に `ai-ax/server/ai` の `createAI().stream(...)` へ渡す。そのため agent は、認可されたばかりの 1 つの room の外を操作できない。

### 1 つの Node process で全体を動かす

同じ `Server` subclass が、browser、socket、object store、timer の mock を使って Node の上で動く。この file に deploy は要らない。

```ts
import { z } from 'zod'
import { x } from 'ai-ax'
import { Server } from 'ai-ax/server'
import { service } from 'ai-ax/test'

const ai = x({ count: 0 }, { name: 'counter' })
        .machine('math', 'server')
        .prepare('add', 'Add a number to count', { by: z.number() }, (q, $) => [q.into(q.math({ a: q.get('count'), b: $.by }), 1), q.set('count', q.reg('1')), q.say(q.reg('1'))])

class Room extends Server {
        ai = ai
        machines() {
                return { math: ({ a, b }) => (a ?? 0) + b }
        }
}

const t = service({ ai, Server: Room }).sim({ title: 'two browsers and one room' })
const room = t.node('server1', 'server')
const alice = t.node('client1', 'client')
const bob = t.node('client2', 'client')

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

export default await t.done()
```

この repository の `pnpm run chore file.ts` は、Workers runtime 向けの code を Node が import できるようにする hook を登録し、file を実行して、export された report を出力する。上の例は `ok file.ts steps 8 | intact 3/0` で終わる。整合性の検査が 3 回成立し、違反は 0 回という意味。それぞれの名前の意味は、下の simulation の章にある。

## エッジレプリカ database

`ai-ax/server/db` は WebAssembly に compile した SQLite で、room の Durable Object の中で動き、object store に replicate する。write するのは room だけ。object store は database を image と patch として 2 つの key に持ち、write はすべて compare-and-swap になる。memory に無い page は、query が必要としたときに range を指定して read する。query の結果は tree に入るので、browser は database を持たずに行を render できる。

```text
  Durable Object (one room)                        object store
 ┌─────────────────────────────┐                ┌───────────────────────┐
 │ SQLite (wasm) ── dirty pages ┼── save ──────▶ │ key 0   image | patch │
 │    ▲ page fault              │◀── range GET ─ │ key 1   image | patch │
 │    └ rows → views → tree ────┼──▶ browsers    └───────────────────────┘
 └─────────────────────────────┘        compare-and-swap on every PUT
```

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
console.log(JSON.stringify(await first.run({ type: 'save' })))
console.log(Object.entries(store.dump()).map(([key, part]) => `${key}: ${part.bytes.length} B`).join(', '))

const second = await open()
console.log(JSON.stringify(await second.run({ type: 'sql', text: 'select "title", "done" from "tasks"' })))

await second.run({ type: 'cell', id: 'me', page: 'tasks', row: 2, col: 'done', text: '1', marks: [] })
await second.run({ type: 'save' })
await first.run({ type: 'cell', id: 'me', page: 'tasks', row: 2, col: 'title', text: 'stale write', marks: [] })
console.log(await first.run({ type: 'save' }).then(() => 'saved', (error) => error.message))
```

`memStore()` は `r2Store(bucket, prefix)` と同じ interface を持つ in-memory の object store なので、この file は Node で動く。出力は次の通り。

```text
{"dirty":0,"next":0,"pages":6,"base":6,"kind":1,"gen":1,"head":0,"tag":"t1","other":1,"spare":null,"image":0,"root":"t1","lack":0,"doubt":null}
0: 927 B
[["title","done"],["write the readme","1"],["ship it","0"]]
store conflict
```

2 つ目の instance は、1 つ目が保存した内容を store から read する。2 つ目が保存した後、1 つ目の内容は古くなり、その保存は、新しい data を上書きせずに reject される。

すべての操作は、実行する前に小さな program に compile され、`listing()` がその全部を返す。下の数値はこの repository で計測した。最初の 2 行は 4 KiB から 6 MiB の database、3 行目は database の simulation (`pnpm run dst`) の 240 seed の値。

| 項目 | 計測値 |
| --- | --- |
| 起動時に object を read する回数 | database が 2 MiB に収まれば 1 回、収まらなければ 2 回。schema の page が先頭の 2 MiB の外にもある 400 table、6 MiB の database では 5 回 |
| 保存 1 回あたりの write | 1 回。内容が変わっていなければ 0 回 |
| 操作 1 回あたりの store の呼び出し | GET 0.060 回、PUT 0.043 回 (45776 回の操作で 2740 回と 1952 回) |
| 大きさの上限 | 4096 B の page が 8192 個 |

## Deterministic simulation

`ai-ax/test` は、生成した操作の列で実際の code を動かし、成立した回数を数えられる規則で判定する。操作の列は seed だけで決まるので、fail は seed の番号で再現できる。生成された step は、手書きの scenario の step と同じ形式で log に残る。framework 自体は ai-ax に依存しない。`test(world)` は規則を受け取り、node からの呼び出しには 1 つの `send` 関数が答える。`service({ ai, Server })` は、app 全体を動かすために用意した設定。

```text
        seed ──▶ use × event × text  (32 regions)
                          │ steps
        ┌─────────────────┼──────────────────┐
        ▼                 ▼                  ▼
   server (restarts,  browsers (one or    object store
   crashes, sleeps)    two, reconnecting)  (failing calls)
        └────── judged after every step ─────┘
                          │
                     axes + log
```

```ts
import { z } from 'zod'
import { x } from 'ai-ax'
import { Server } from 'ai-ax/server'
import { service } from 'ai-ax/test'

const ai = x({ count: 0 }, { name: 'counter' })
        .machine('math', 'server')
        .prepare('add', 'Add a number to count', { by: z.number() }, (q, $) => [q.into(q.math({ a: q.get('count'), b: $.by }), 1), q.set('count', q.reg('1')), q.say(q.reg('1'))])

class Room extends Server {
        ai = ai
        machines() {
                return { math: ({ a, b }) => (a ?? 0) + b }
        }
}

export const { sim } = service({ ai, Server: Room })

const t = sim({ title: 'seed 7', seed: 7 })
const region = await t.explore({ seed: 7, turns: 12 })
const report = await t.done()

console.log(region.use, region.event, region.text, report.log.slice(3, 6).join(', '))

export default report
```

seed 7 は region `crowd` × `fault` × `ascii`、つまり 2 つの browser と、呼び出しが fail する store で、操作の列は `client2 add {"by":8}, client1 add {"by":3}, server1 add {"by":6}` から始まる。`pnpm run chore file.ts` は `ok file.ts steps 27 | blind 10/0 durable 1/0 fence 20/0 frame 10/0 intact 1/0 link 20/0 near 40/0 once 2/0 refs 20/0 seat 10/0 stack 20/0 stamp 10/0 state 20/0 still 2/0` で終わる。数字は、規則ごとの成立した回数と違反した回数。`pnpm run chore seed file.ts 0-31 12` は 32 個の region をすべて実行し、876 step で違反は 0 件だった。

| axis | 判定する内容 |
| --- | --- |
| `near` `back` `woken` | 接続中のすべての browser の tree が、server の tree と一致する。reconnect した後と、server が hibernation から復帰した後も同じ |
| `state` `refs` `pair` `home` `copy` `stack` `seat` | tree は宣言した型を保ち、参照、page、table、layout が互いに矛盾しない |
| `done` `half` `known` | accept した入力は table か layout に有り、reject された入力は何も変更せず、存在する item が見つからないと報告されることはない |
| `frame` `blind` `stamp` | 入力は指定した page だけを変更し、どの種類の変更にも専用の判定があり、更新日時は変わった行だけが新しくなる |
| `undo` `redo` `vain` `open` | undo すると編集の前に、redo すると編集の後に戻る。何も変更しなかった入力は undo の履歴を消費せず、開いている行は同じ行のまま |
| `both` `two` | 2 人が同じ文を編集すると両方の入力が残り、片方が undo しても、もう片方の編集は残る |
| `durable` `once` `intact` | 再び起動した room は、保存した内容か画面に表示した内容を持つ。変更の無い保存は何も write せず、保存した database は整合性の検査 (integrity check) に成功する |
| `still` | 接続したまま入力が無い room は、message を送らず、store を read も write もせず、timer を残さない |
| `fence` `link` `shelf` `guest` | user 自身の file の外は read も write もしない。公開中の表示と実際に公開している内容、file の一覧と store の内容はそれぞれ一致し、form の回答は 1 度だけ届く |

seed の範囲を実行すると、axis と一緒に、statement ごとの accept と reject の回数、1 度も判定されなかった規則、1 度も accept されなかった入力の field を出力する。

この repository の `chore` command は、simulation の周辺の作業を受け持つ。Workers 向けの code を Node で import するための hook を登録し、scenario の file と seed の範囲を実行する。`ai-ax/chore` には、package の木、compile した statement、simulation の結果を Markdown に変換する関数がある。
