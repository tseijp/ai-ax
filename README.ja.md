# ai-ax

AI Agent Experience (AI/AX) library for Hono + Cloudflare.

ai-ax は、web アプリの「人間向けの体験 (UI/UX)」と「AI agent 向けの体験 (AI/AX)」を 1 つの操作面として実装するための library。操作は単一の `ai` object 上で 1 度だけ宣言され、その宣言が人間には click handler、LLM には MCP tool として同時に機能する。両者は同じ realtime 状態を読み書きする。

library 全体を支える考えは 3 つ。**one action**、**one tree**、**one road**。

## Why

web は「操作するのは人間」という前提で UI/UX を積み上げてきた。そこへ後から LLM の操作経路を足すと、操作面が 2 つ、認証認可が 2 系統、バグも 2 倍になる。2 つの実装は必ずずれていき、そのずれは数週間後の log でようやく見つかる。

ai-ax は 2 つ目の実装を管理するのではなく、消す。AI agent をアプリのユーザーの一人として扱い、画面を見る人間と同じ状態を読ませ、同じ操作を呼ばせる。開発者が UI のボタンを click して debug すれば、その debug 済みコードがそのまま MCP 経由で agent が実行するコードになる。ずれていく「もう 1 つの実装」は存在しない。

**one action** — 操作の最小単位を 1 度だけ宣言し、UI と MCP の両方から同じ実装に到達させる。**one tree** — 全状態は単一の yjs の木であり、人間には描画された画面として、LLM には木の dump として同じものが見える。**one road** — アプリが library に触れる道は `aiax()` が返す 1 つの `ai` object だけであり、tool も状態も context も設定もすべてこの道を通る。

## What

前提となる構成は Hono + Cloudflare Workers。realtime 同期は partyserver (Durable Objects) + yjs、認証は Auth.js、LLM は Claude API の MCP connector。Hono への依存は `ai-ax/hono` entry に閉じ込められており、他の entry は framework に依存しない。

### one action

`aiax(params, config)` が `ai` object を組み立てる。第一引数は型付きの状態 key とその初期値の宣言 (初期値を持たない key は `aiax<Keys>()` の型引数で宣言する)、第二引数が service の config。

<!-- prettier-ignore -->
```ts
// actions.ts
import { aiax } from 'ai-ax'
import { z } from 'zod'

const game = (a) => a
        .action('place_mark', '空きマスへ印を置く', { cell: z.number().min(0).max(8) }, ({ cell }, ai) => ai.data().set(`board/${cell}`, ai.turn))
        .action('reset_board', '盤面を初期化する', () => import('./reset'))

export default aiax(
        { turn: 'o', status: '' },
        { name: 'demo', own: ({ sub }) => sub },
)
        .describe('マルバツゲーム。o が人間、x が AI。', game)
        .client('send_chat', 'Claude へ prompt を送る', { prompt: z.string() }, () => import('./chat'))
```

`.action` は両側で、`.client` は browser のみで、`.server` は Durable Object のみで動き、反対側からの呼び出しは共有 doc 上の act-req / act-res で届けられる。各宣言は `(name, description?, schema?, 実装)` を取り、実装は inline の関数か、default export が `(input, ai)` を受ける dynamic import。関数を file に分けたいときは dynamic import を使い、他所から呼ぶときは実装関数ではなく `ai.xxx` を呼ぶ。説明文は `.describe(text, fn)` の入れ子で階層的に連結され、MCP tool の description になる。tool 名・入力 schema・結果は `ai` の型に流れ込み、`ai.place_mark({ cell: 4 })` は型が通り `ai.place_mark(true)` は通らない。

第一引数で宣言した状態は yjs の木に住み、ただの property として読み書きする — `ai.turn = 'x'` は全 browser と agent の次の観測に同期される。path を key にするアプリ向けには `ai.data()` が生の `Y.Map` を返し、`rows / scan / wipe / tx / history` が prefix 検索・transaction・UndoManager を同じ道の上で提供する。`get_tree` は library 組み込みの tool であり、説明文だけを `config.tree` で差し替える。

### context と abstract / override

実行時にしか存在しない値 — Cloudflare binding、認可済み user、room — は module の global 変数ではなく、同じ `ai` object を通って action 実装に届く。server は `ai.use({ ... })` で注入し、すべての実装は第二引数に `ai` を受け取る。

```ts
// server.ts
import { Server } from 'ai-ax/server'
import ai from './actions'

export class PartyServer extends Server {
        r2 = createR2(this.env.my_r2_driver)
        hook = (run: () => Promise<any>) => (ai.use({ r2: this.r2, sub: this.name }), run())
}
```

`.abstract(name)` は実装より先に action から呼べる関数を宣言し、`.override(name, (input, next, ai) => ...)` が onion 型でその実装を与える・包む — `next(input)` は下にあった関数を実行し、override のない abstract は reject する。override は tool 自身にも割り込めるため、Claude API が送ってくる変数を browser 側で書き換えてから実行する用途もこの 1 つの機構で賄う。

### worker と Durable Object

```ts
// index.ts
import { Hono } from 'hono'
import { hono } from 'ai-ax/hono'
import ai from './actions'

export default new Hono().use('*', hono(ai))
export { Server as PartyServer } from 'ai-ax/server'
```

`hono(ai, extra?)` は `/parties/*` を websocket 同期へ、`/api/mcp` を MCP server へ、`POST /api/llm` を Claude 中継へ振り分け、Auth.js の session も処理する。それ以外はすべて自作の route へ素通しする。`extra` には system prompt や Auth.js の `adapter` など server 専用の config を merge でき、browser の bundle には入らない。app の route と衝突する場合は config の `endpoint` / `relay` で MCP と中継の path を移せる。

`Server` が Durable Object。hibernation をまたいで所有 user を記録し、grant ごとに action 実行を直列化し、config の `load` / `save` hook で doc を永続化する — `load` は doc の初回起動時に snapshot を復元し、`save` は更新の debounce・durable alarm・切断のたびに走る。`snapshot(doc, keys?)` は doc 全体または指定した map だけを encode する。`lobby` の room は永続化を素通しするため、匿名の top page を R2 なしで遊べる状態にできる。

```ts
aiax(
        {},
        {
                name: 'keeper',
                lobby: 'keeper',
                own: async ({ env, sub, path }) => (await env.my_r2_driver.head(`${sub}/${path}`))?.customMetadata?.site ?? '',
                load: async ({ env, sub, path }) => (await env.my_r2_driver.get(`${sub}/${path}`))?.arrayBuffer(),
                save: ({ env, sub, path, room }, buf) => env.my_r2_driver.put(`${sub}/${path}`, buf, { customMetadata: { kind: 'keeper', site: room } }),
        },
)
```

### one resolver

認可は上の `own` 1 つの関数に集約される。`{ env, sub, path }` を受けて「この user がどの部屋に入れるか」だけを答え、空文字は拒否。credential は 2 種類だけで、どちらも `AUTH_SECRET` で署名された jwt — browser 経路の Auth.js session cookie と、llm 中継が turn ごとに発行して Claude API が `/api/mcp` へ運ぶ grant jwt `{ sub, path }`。LLM は token の中身を選べず、書き換えれば署名が壊れる。つまり agent はその瞬間に認可された 1 部屋の中に封じられる。Durable Object へは worker binding 経由でのみ到達でき、worker が room 名と user header を認可済みの値で必ず上書きする。

### browser と React

```tsx
import { useClient } from 'ai-ax/react'
import ai from './actions'

const App = () => {
        const { turn, status } = useClient(ai)
        return <button onClick={() => ai.place_mark({ cell: 0 })}>{turn}</button>
}
```

`useClient(ai, route?)` は 1 度だけ接続し、木を購読し、変化のたびに component を再描画する。hook を使わずに状態を取り出す component 形が `Client`。React の外では `ai-ax/client` の `client(ai, route?)` が同じ接続を行い、`hydrate(ai, entries, wake?)` は公開済みの JSON snapshot から Durable Object を起こさずに local doc を組み立てる。`createStream()` は中継の text protocol (`[tool]` 行が tool 呼び出し、`[usage]` 行が turn の終わり) の browser 側の相棒。共有の木にも snapshot にも載せたくない browser local の状態のために、小さな atom store (`atom` / `setAtom` / `useAtomValue`) も同じ entry から使える。

## How

| entry          | 主な export                                              | 動作場所              |
| -------------- | -------------------------------------------------------- | --------------------- |
| `ai-ax`        | `aiax`                                                   | どこでも (isomorphic) |
| `ai-ax/hono`   | `hono`                                                   | worker                |
| `ai-ax/server` | `Server`, `snapshot`                                     | Durable Object        |
| `ai-ax/client` | `client`, `hydrate`, `createStream`, `ALIAS`             | browser               |
| `ai-ax/react`  | `useClient`, `Client`, `atom`, `setAtom`, `useAtomValue` | browser (React)       |
| `ai-ax/const`  | protocol 定数 (path と header 名)                        | 両方                  |

`aiax(params, config)` と `hono(ai, extra)` の config key:

| key       | 型                         | 既定値                                    | 説明                                                     |
| --------- | -------------------------- | ----------------------------------------- | -------------------------------------------------------- |
| name      | `string`                   | `'aiax'`                                  | service id。MCP server 名になる                          |
| tree      | `string`                   | 汎用の説明文                              | 組み込み get_tree tool の説明文                          |
| own       | `(at: Peer) => string`     | 全拒否                                    | 認可 resolver。`''` で拒否                               |
| adapter   | `(env) => Adapter`         | なし                                      | Auth.js adapter の factory。省略時は jwt のみ            |
| lobby     | `string`                   | なし                                      | 匿名で開放する非永続の部屋 1 つ                          |
| load      | `(at: Saved) => buf`       | なし                                      | doc 初回起動時の snapshot 復元                           |
| save      | `(at: Saved, buf) => void` | なし                                      | debounce / alarm / 切断時の snapshot 永続化              |
| keys      | `string[]`                 | doc 全体                                  | snapshot に含める map 名                                 |
| alias     | `string`                   | `'my-room'`                               | 「自分の部屋」を指す接続名。`own` の結果へ書き換えられる |
| system    | `string`                   | `''`                                      | LLM の system prompt                                     |
| model     | `string`                   | `'claude-sonnet-5'`                       | Claude API の model id                                   |
| claude    | `string`                   | `'https://api.anthropic.com/v1/messages'` | Claude API の URL。AI Gateway 経由に差し替え可           |
| maxTokens | `number`                   | `32000`                                   | 1 応答の max_tokens                                      |
| maxTurns  | `number`                   | `10`                                      | pause_turn 継続の上限回数                                |
| binding   | `string`                   | `'v1'`                                    | Durable Object binding 名                                |
| endpoint  | `string`                   | `'/api/mcp'`                              | MCP endpoint の path                                     |
| relay     | `string`                   | `'/api/llm'`                              | LLM 中継の path                                          |
| version   | `string`                   | `'1.0.0'`                                 | MCP server の version 表記                               |
| salt      | `string`                   | `'authjs.mcp-token'`                      | grant jwt の salt。service ごとの分離                    |
| maxAge    | `number`                   | `43200` (12h)                             | grant jwt の有効秒数                                     |
| cookie    | `{ apex, services }`       | なし                                      | subdomain 間で session cookie を共有する service 群      |
| providers | `any[]`                    | Google                                    | Auth.js providers の差し替え                             |

`x-user-sub` / `x-user-path` の header 名と anthropic-version は library 内部の protocol 定数であり、意図的に設定不可。protocol の両端は同時に変わる必要があるため。
