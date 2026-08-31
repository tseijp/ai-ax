# ai-ax

AI Agent Experience (AI/AX) library for Hono + Cloudflare.

ai-ax は、web アプリの「人間向けの体験 (UI/UX)」と「AI agent 向けの体験 (AI/AX)」を 1 つの操作面として実装するための library。操作は 1 度だけ宣言され、その宣言が人間には click handler、LLM には MCP tool として同時に機能する。両者は同じ realtime 状態を読み書きする。

library 全体を支える考えは 3 つ。**one action**、**one tree**、**one resolver**。

## Why

web は「操作するのは人間」という前提で UI/UX を積み上げてきた。そこへ後から LLM の操作経路を足すと、操作面が 2 つ、認証認可が 2 系統、バグも 2 倍になる。2 つの実装は必ずずれていき、そのずれは数週間後の log でようやく見つかる。

ai-ax は 2 つ目の実装を管理するのではなく、消す。AI agent をアプリのユーザーの一人として扱い、画面を見る人間と同じ状態を読ませ、同じ操作を呼ばせる。開発者が UI のボタンを click して debug すれば、その debug 済みコードがそのまま MCP 経由で agent が実行するコードになる。ずれていく「もう 1 つの実装」は存在しない。

![one action, one tree](https://r.tsei.jp/ai-ax/concept.svg)

**one action** — 操作の最小単位を 1 度だけ宣言し、UI と MCP の両方から同じ実装に到達させる。**one tree** — 全状態は単一の yjs の木であり、人間には描画された画面として、LLM には `get_tree` の観測結果として同じ木が見える。**one resolver** — 認可は「誰がどの部屋に入れるか」を決める 1 つの関数に集約され、人間も AI もすべての経路がそこを通る。

## What

前提となる構成は Hono + Cloudflare Workers。realtime 同期は partyserver (Durable Objects) + yjs、認証は Auth.js、LLM は Claude API の MCP connector。ai-ax はその接続部 — 認証、認可、realtime 同期、MCP server、LLM 中継 — を Hono middleware として提供する。

![stack](https://r.tsei.jp/ai-ax/stack.svg)

worker 側は合成 middleware を 1 つ置くだけでよく、Durable Object は re-export で済む。

```ts
import { Hono } from 'hono'
import { createAiax, ownSelf } from 'ai-ax'
import { PROMPT } from './prompt'
import './actions'

const ai = createAiax({ name: 'demo', own: ownSelf(), database: (e) => e.my_d1, system: PROMPT })
const app = new Hono().use('*', ai.all())

export default app
export { AiaxServer } from 'ai-ax/server'
```

`ai.all()` は `/parties/*` を websocket 同期へ、`/api/mcp` を MCP server へ、`POST /api/llm` を Claude 中継へ振り分け、Auth.js の session も処理する。それ以外はすべて自作の route へ素通しする。export した `AiaxServer` は binding 名 `v1` の Durable Object として deploy する。

### one action

```ts
import { action } from 'ai-ax/action'
import { z } from 'zod'

export const placeMark = action<{ cell: number }, string>(() => import('./actions/place-mark'), 'both', {
        name: 'place_mark',
        description: '空いているマスに現在の手番の印を置く',
        input: { cell: z.number().describe('マス番号 0-8') },
})
```

この 1 つの宣言から 2 つのものが生まれる。UI の event handler から呼べる async 関数と、LLM に公開される MCP tool (name / description / zod input schema)。第 1 引数は dynamic import でも実装関数そのものでもよく、bundle を分けたい service にも 1 file で書きたいアプリにも合う。

`side` は「その実装がどこでなら動けるか」を表し、反対側から呼ばれたときは ai-ax が境界を越えて実行を届ける。

| side     | 動作場所                          | 反対側から呼ばれたとき                             |
| -------- | --------------------------------- | -------------------------------------------------- |
| `both`   | browser と Durable Object の両方  | 呼んだ側でそのまま実行                             |
| `client` | browser のみ (browser API が必要) | yjs 上の act-req / act-res で接続中 browser へ委譲 |
| `server` | Durable Object のみ               | Durable Object へ転送                              |

action の中では `data()` が共有の `Y.Map` (`tree`) を返す。ここへの書き込みは接続中の全 browser に realtime 同期され、LLM が観測するのも全く同じ木。だから agent の操作は人間の画面にその場で現れる。

browser 側は 1 度接続すればすべてが動き出す。

```ts
import { ALIAS, connect } from 'ai-ax/client'

const link = connect({ room: ALIAS })
link.synced(() => boot())
```

client は常に別名 `my-room` で接続する。server が認可済みの room 名へ書き換えるため、client が実際の room 名を選ぶことはない。

### one resolver

credential は 2 種類だけ。どちらも `AUTH_SECRET` で署名された jwt であり、平文の user id が network を渡ることはない。

| 経路                       | credential                   | 発行                              | 検証                                  |
| -------------------------- | ---------------------------- | --------------------------------- | ------------------------------------- |
| Browser → Worker           | session cookie (Auth.js jwt) | `/api/auth` (Google OAuth)        | `userSub()`                           |
| Claude → Worker `/api/mcp` | grant jwt `{ sub, path }`    | llm middleware が認可後に発行     | `readGrant()`                         |
| Worker → Durable Object    | room 名 + `x-user-sub`       | worker が認可済みの値で必ず上書き | DO へは worker binding 経由でのみ到達 |

認可は 1 つの関数に集約される。

```ts
type Own = (env: any, sub: string, path: string) => Promise<string> | string
```

答えるのは「この user はこの path に対してどの部屋を得るか」だけで、空文字は拒否。`ownSelf()` は user 本人の id を返す (個人アプリ: 全員が自分だけの部屋を持つ)。`ownSite(bucket)` は R2 の file metadata を引く (editor アプリ: file を所有していればその部屋が開く)。D1 の所属 table を join する resolver も同じ型で書ける。

grant jwt は llm middleware が turn ごとに発行し、Claude API がすべての MCP request に載せて `/api/mcp` へ運ぶ。MCP server は毎回署名を検証してから操作を実行する。LLM は token の中身を選べず、書き換えれば署名が壊れる。つまり agent はその瞬間に認可された 1 部屋の中に封じられる。

![grant sequence](https://r.tsei.jp/ai-ax/grant.svg)

### LLM 中継

`POST /api/llm` に `{ path, prompt, model?, messages? }` を送ると、認可 → grant 発行 → MCP server 付きで Claude API 呼び出し → text stream 中継、が 1 本で流れる。`messages` は prompt の前に積む過去の会話。library は履歴を保存しない — 何をどこへどんな形で永続化するかはアプリの決めごとであり、ここに渡されたものをそのまま再生するだけ。

stream は素の text で、`[tool] server name` の行が tool 呼び出しを、末尾の `[usage] ...` の行が turn の終わりを表す。この wire format の browser 側の相棒が `createStream()`。

```ts
import { createStream } from 'ai-ax/client'

const stream = createStream()
const items = await stream.send({ prompt, path, model, messages }, (u) => draw(u.items))
```

`parse` は raw text を `{ text, tools }` の item 列に分解して usage を隠し、`send` は POST しながら parse 済みの update を流す。対になる `pack` / `unpack` は完成した応答を保存可能な `{ reply, tools }` 形式と相互変換する。アプリは wire format そのものに触れずに、会話の描画・永続化・再生ができる。

## How

| entry          | 主な export                         | 動作場所                 |
| -------------- | ----------------------------------- | ------------------------ |
| `ai-ax`        | `createAiax`, `ownSelf`, `ownSite`  | worker (Hono middleware) |
| `ai-ax/client` | `connect`, `createStream`, `ALIAS`  | browser                  |
| `ai-ax/action` | `action`, `actions`, `data`, `side` | 共有の action 宣言       |
| `ai-ax/server` | `AiaxServer`                        | Durable Object           |
| `ai-ax/const`  | protocol 定数 (path と header 名)   | 両方                     |

`createAiax(config)` は以下を受け取り `{ all, auth, party, mcp, llm }` を返す。`all()` が上で示した合成 middleware で、4 つの factory は個別にも使える。

| key       | 型                    | 既定値                                    | 説明                                                        |
| --------- | --------------------- | ----------------------------------------- | ----------------------------------------------------------- |
| name      | `string`              | 必須                                      | service id。MCP server 名になる                             |
| own       | `Own`                 | 必須                                      | 認可 resolver。`''` で拒否                                  |
| database  | `(env) => D1Database` | なし                                      | Auth.js DrizzleAdapter に渡す D1。省略時は adapter なし jwt |
| lobby     | `string`              | なし                                      | 匿名で開放する demo 部屋 1 つ。省略時は全経路で認証必須     |
| alias     | `string`              | `'my-room'`                               | 「自分の部屋」を指す接続名。`own` の結果へ書き換えられる    |
| system    | `string`              | `''`                                      | LLM の system prompt                                        |
| model     | `string`              | `'claude-sonnet-5'`                       | Claude API の model id                                      |
| claude    | `string`              | `'https://api.anthropic.com/v1/messages'` | Claude API の URL。AI Gateway 経由に差し替え可              |
| maxTokens | `number`              | `32000`                                   | 1 応答の max_tokens                                         |
| maxTurns  | `number`              | `10`                                      | pause_turn 継続の上限回数                                   |
| binding   | `string`              | `'v1'`                                    | Durable Object binding 名                                   |
| endpoint  | `string`              | `'/api/mcp'`                              | MCP endpoint の path                                        |
| version   | `string`              | `'1.0.0'`                                 | MCP server の version 表記                                  |
| salt      | `string`              | `'authjs.mcp-token'`                      | grant jwt の salt。service ごとの分離                       |
| maxAge    | `number`              | `43200` (12h)                             | grant jwt の有効秒数                                        |
| cookie    | `{ apex, services }`  | なし                                      | subdomain 間で session cookie を共有する service 群         |
| providers | `any[]`               | Google                                    | Auth.js providers の差し替え                                |

`x-user-sub` / `x-user-path` の header 名と anthropic-version は library 内部の protocol 定数であり、意図的に設定不可。protocol の両端は同時に変わる必要があるため。
