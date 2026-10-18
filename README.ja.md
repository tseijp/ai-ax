# ai-ax

Hono + Cloudflare のための AI Agent Experience (AI/AX) library。

ai-ax は、web app の人間向け体験 (UI/UX) と AI agent 向け体験 (AI/AX) を 1 つの面として作る。操作は 1 回だけ宣言され、その 1 つの宣言が、画面を見ている人にとっては click handler、LLM にとっては MCP tool として同時に働き、両者が読み書きする 1 つの realtime state に支えられる。

library を支える考えは 3 つ — **one action**、**one tree**、**one road** — で、どれも slogan ではなく指差せる機構。one action は UI・MCP server・反対側への転送の 3 経路が読む単一の tool registry、one tree は画面として描画され、agent の観測として dump され、永続化の snapshot として encode される単一の yjs map、one road は全 runtime の adapter が受け取る単一の `ai` object。

## Why

AI agent は web サイトのもう 1 人のユーザーになった。しかし web は人間が操作する前提で作られてきたため、agent をブラウザとは別の第 2 経路として後付けすると、すべてが 2 重になる。2 つの操作面、2 つの認証 stack、2 組の bug、およそ 2 倍の管理すべきコード。2 つの複製は必ず乖離し、その乖離はたいてい数週間後に log の中で見つかる。

ai-ax は第 2 の複製を保守する代わりに、複製そのものを消す。人間と agent が同じ状態を読み、同じ操作を呼ぶので、操作の宣言がそのまま MCP tool になり、実装はちょうど 1 箇所に住む。すべての操作は、ブラウザの click 由来でも MCP request 由来でも partyserver で realtime に同期されるため、agent の一手は起きたその瞬間に人間の画面へ現れる。

認証は 2 人のユーザーが本当に異なる唯一の場所で、Claude API からの MCP request はブラウザの session をそのまま運べない。ai-ax はこの隙間を署名付き token で閉じる。ユーザーが prompt を送ると Hono 側が token を発行して Claude API に渡し、その token がすべての MCP request に載って戻り、MCP server は署名を検証してから操作を実行する。

## What

想定 stack は Cloudflare Workers 上の Hono。realtime 同期は partyserver — Cloudflare 製品となったあと非推奨になった partykit の後継 — が Durable Objects 上で yjs doc を動かし、Cloudflare に直接 deploy される。認証は Auth.js、LLM は Claude API とその MCP connector。Hono 自体は `ai-ax/hono` entry に閉じ込められ、他のすべての entry は framework 非依存に保たれる。

library 全体は 1 つの loop になっている。ブラウザと agent は同じ room に入り、click された操作も tool call された操作も同じ doc に着地して、両者へ同期し返される。

```mermaid
sequenceDiagram
    autonumber
    participant Browser
    participant Worker as Worker (hono(ai))
    participant DO as Durable Object (Server / yjs)
    participant Claude as Claude API

    Browser->>Worker: websocket /parties/v1/my-room (session cookie)
    Worker->>Worker: read sub from the session, then the adapter's getUser
    alt no session or no stored user
        Worker-->>Browser: 401 (a page request is redirected to login)
    else signed in
        Worker->>DO: forward, alias rewritten to the user's room
        DO->>DO: onLoad = restore the doc from DO storage
        DO-->>Browser: yjs sync (tree = screen)
    end

    Browser->>Worker: POST /api/llm { prompt } (session cookie)
    Worker->>Worker: own() again, then mint grant jwt { sub, path }
    Worker->>Claude: messages + mcp_servers { url: /api/mcp, authorization_token: grant }
    loop every tool call
        Claude->>Worker: POST /api/mcp (Bearer grant)
        Worker->>Worker: verify signature, getUser checks the user, own() checks the path
        Worker->>DO: act { name, input } to the user's room
        DO->>DO: run the same action the UI calls (client-side acts round-trip over the doc)
        DO-->>Browser: yjs sync (the agent's move appears on screen)
        DO-->>Claude: tool result
    end
    Claude-->>Worker: streamed reply
    Worker-->>Browser: text stream ([tool] lines, [usage] line)
    DO->>DO: onSave = store the doc, then config.save(snapshot) on debounce
```

### One action

`x(params, config)` が `ai` object を組み立てる。第一引数は型付きの state key とその初期値を宣言し (初期値を undefined から始めたい key は `x<Keys>()` と書く)、第二引数が service の config。

<!-- prettier-ignore -->
```ts
// actions.ts
import { x } from 'ai-ax'
import { z } from 'zod'

export default x(
        { count: 0 },
        { name: 'counter', tree: 'count is the current value. Observe before acting', own: ({ sub }) => sub },
)
        .describe('A counting app.', (ai) =>
                ai
                        .action('increment', 'Add 1 to the current value', () => ++ai.count)
                        .action('overwrite', 'Overwrite the current value', { count: z.number() }, ({ count }) => (ai.count = count)),
        )
        .client('notify', 'Show an alert in the browser', { text: z.string() }, ({ text }) => alert(text))
        .server('heavy', 'Run heavy work on the server', { src: z.string() })
```

各定義は tool 名だけを先頭に取り、それ以降の description・zod schema・implementation は順不同 — 各部分は型で判別されるため、短い handler は hono 風に `(name, schema, fn)`、名前付きの handler は schema を末尾に置いた `(name, fn, description, schema)` と、全体が最も読みやすい並びで書ける。implementation は `(input, ai)` を受ける inline の関数で、片側でしか動かない本体は宣言から外してその側の `.override` で供給するため、重いコードやブラウザで動かないコードは反対側の bundle から外れる。`.action` は呼んだ側で、`.client` はブラウザだけで、`.server` は Durable Object だけで実行される。反対側から呼ばれた場合は共有 doc の上を request が渡り、結果が返ってくるので、LLM からの tool call が接続中のブラウザで dialog を開き、ユーザーが選んだ結果を返すこともできる。`.describe(text, fn)` block は入れ子にでき、その text は階層的に連結されて MCP tool の説明文になる。`get_tree` は built-in — すべての service が同じ観測 tool を持ち、`config.tree` がその説明文を差し替える。

宣言した名前と schema は `ai` の型に流れ込む。`ai.overwrite({ count: 3 })` は型検査を通り、`ai.overwrite(true)` と `ai.missing()` は通らない。implementation を持たない定義 (`.client('open', 'Open in the browser', { id: z.string() })`) は abstract で、schema 付きの tool として一覧に載り、`.override(name, fn)` が実行できる側で本体を供給するので、ブラウザ専用・server 専用のコードが反対側の bundle に入ることはない。

### One tree

共有されるすべての state は単一の yjs map に住む。第一引数で宣言した state は素の property として読み書きでき — 上の `ai.count = 3` は接続中のすべてのブラウザと、agent の次の `get_tree` に同期する — 宣言していない key も同じ proxy を通る。反復する行は `name/id` の key 規約で `ai['files/a.txt'] = entry`・`ai['files/a.txt']`・`delete ai['files/a.txt']` と読み書きする。`ai.rows(prefix)` は prefix 直下の子を `pos` 順に列挙し、`ai.scan(prefix)` は子孫すべてを列挙し、`ai.wipe(prefix)` はそれらを削除する。`ai.tx(fn, origin?)` は書き込みの 1 transaction 化、`ai.history(options?)` は同じ map の上の undo manager。`ai.data()` が下層の `Y.Map` を露出するのは、property では表現できない `observe` 購読と全 key の走査のためだけ。

tree は永続化の単位でもある。Durable Object は doc 全体を自身の storage に保持して hibernation をまたぐため、起き直した instance はブラウザと同じ yjs item を持ち、起動時に何も書き直さない。`config.load` は `set_file` で file を開くとき snapshot を復元し、`config.save` は update の debounce で snapshot を保存し、`ai.snapshot()` がそれを encode する。`config.ui` は揮発 key を宣言する (末尾 `/` は prefix 扱い)。揮発 key は同期され `get_tree` にも現れるが、snapshot と undo の capture からは除外されるので、保存された file には制作物だけが残り、開いていた menu は残らない。`config.history` は `captureTimeout` などの `Y.UndoManager` option を merge する。共有 tree に入れたくない state は、意図して道から降りる。`ai-ax/client/ui` entry は IME の buffer や chat stream のような browser local な値のための小さな atom store (`atom`、`setAtom`、`useAtomValue`) を同梱する。

```ts
x(
        {},
        {
                name: 'notes',
                own: async ({ env, sub, path }) => (await env.my_bucket.head(`${sub}/${path}`))?.customMetadata?.site ?? '',
                load: async ({ env, sub, path }) => (await env.my_bucket.get(`${sub}/${path}`))?.arrayBuffer(),
                save: ({ env, sub, path, site }, buf) => env.my_bucket.put(`${sub}/${path}`, buf, { customMetadata: { site } }),
        },
)
```

### One road

app が library に触れるのは 1 つの `ai` object を通してだけで、各 runtime にはそれを受け取る adapter がちょうど 1 つずつある。

<!-- prettier-ignore -->
```ts
// index.ts (worker + Durable Object)
import { Hono } from 'hono'
import { hono } from 'ai-ax/hono'
import { Server } from 'ai-ax/server'
import { PROMPT } from './prompt'
import ai from './actions'

export default new Hono().use('*', hono(ai, { system: PROMPT }))
export class PartyServer extends Server {
        ai = ai
}
```

```tsx
// client.tsx (browser)
import { useClient } from 'ai-ax/client/ui'
import ai from './actions'

const App = () => {
        const { count } = useClient(ai)
        return <button onClick={() => ai.increment()}>{count}</button>
}
```

`hono(ai, extra?)` は `/parties/*` を websocket 同期へ、MCP endpoint・LLM relay・Auth.js session をそれぞれの処理へ routing し、それ以外は session が保存済みのユーザーに解決できたときだけ app 自身の route に fall through させる — 匿名の page request は `login` (既定は Auth.js の sign-in page) へ redirect され、それ以外の匿名 request は拒否され、公開 path を通す述語は `open(c)` の 1 つだけ。`extra` には system prompt や Auth.js の `adapter` のような server 専用 config を merge でき、これらはブラウザの bundle に入らない。`Server` は Durable Object で、app の subclass が唯一の `ai` を代入し (`class PartyServer extends Server { ai = ai }`)、doc と開いている file を自身の storage に保持して hibernation をまたぎ、action の実行を直列化し、`load` / `save` hook を駆動する。`useClient(ai)` は 1 回だけ接続して tree の変化ごとに再描画し (`Client` が component 形、`client(ai)` が React なしの形。`route.synced` は最初の同期後に呼ばれ、`route.room: ''` は接続せず local doc を開く)、`hydrate(ai, entries)` はその local doc を公開済みの JSON snapshot から満たし、Durable Object を一切起こさない。

runtime にしか存在しない値 — Cloudflare の binding、認可されたユーザー、room — も module の global 変数ではなく同じ道を通る。`.abstract(name)` は誰かが実装する前から action が呼べる関数を宣言し、`.override(name, (input, next, ai) => ...)` は onion 型で実装を供給または wrap する。`next(input)` は下にあったものを実行する。Durable Object は毎回の実行前に既知の abstract を 1 つだけ override する: `ai.peer()` は認可済みの `{ env, room, sub, path, site }` を返し、それ以外に app が必要とするもの (R2 client や sandbox runner) は app が actions で宣言し `PartyServer` で override する abstract になる。override は tool 自体にも割り込めるので、Claude API が送ってきた変数を action の実行前にブラウザ側で書き換えるのはこの仕組み。

`ai-ax/client/ui` の `createStream()` は relay の wire format のブラウザ側。relay への `POST` は plain text を stream し、`[tool]` 行が各 MCP call を、末尾の `[usage]` 行が turn の終わりを示す。`parse` / `send` / 過去 `messages` の replay が、app が format 自体に触れずに会話を描画・継続するために必要な部品になる。

### One resolver

sign in したユーザーは room を 1 つだけ持ち、他のユーザーは入れない。session の無い request と、session の示すユーザーを adapter がもう見つけられない request は Durable Object に届かないため、user 行の削除がユーザーを締め出す唯一の手段になる。その room がどの file を載せるかは単一の `own` 関数が決める。`{ env, sub, path }` を与えると、このユーザーがその path に持つ file の id を答え、空文字が拒否。credential は 2 種類しか存在せず、どちらも `AUTH_SECRET` で署名された jwt — 素のユーザー id が network を渡ることはない。

| 経路                    | credential                   | 発行者                            | 検証者                                |
| ----------------------- | ---------------------------- | --------------------------------- | ------------------------------------- |
| Browser → Worker        | session cookie (Auth.js jwt) | `/api/auth` (既定は Google OAuth) | Auth.js の session、次に adapter の `getUser` |
| Claude → Worker MCP     | grant jwt `{ sub, path }`    | LLM relay が prompt ごとに発行    | 全 tool 実行前の署名検証と `getUser`  |
| Worker → Durable Object | room 名 = user id            | worker が session の id で上書き  | DO へは worker 経由でしか到達できない |

ブラウザは常に alias room `my-room` へ接続し、worker がそれをユーザー自身の room へ書き換えるので、client が本物の room 名を選ぶことはなく、user id が URL に出ることもない。組み込みの `set_file` tool が room の載せる file を入れ替える。開いている file を保存し、shell state 以外の全 key を `load` の返す snapshot で置き換え、path を `file` key に書く。grant jwt はユーザーが prompt を送ったときに発行され、Claude API がすべての MCP request に載せて返してくる。LLM は token の中身を選べず、書き換えれば署名が壊れるため、agent はどの瞬間も、たったいま認可された 1 つの room に、最長 `maxAge` 秒だけ封じ込められる。

## How

| entry                  | 主な export                                                                  | 実行場所              |
| ---------------------- | ---------------------------------------------------------------------------- | --------------------- |
| `ai-ax`                | `x`                                                                          | どこでも (isomorphic) |
| `ai-ax/hono`           | `hono`                                                                       | worker                |
| `ai-ax/server`         | `Server`                                                                     | Durable Object        |
| `ai-ax/client`         | `client`, `hydrate`                                                          | browser               |
| `ai-ax/client/ui`      | `useClient`, `Client`, `atom`, `setAtom`, `useAtomValue`, `Icon`, `Drop`     | browser (React)       |
| `ai-ax/client/ui`      | `configureChat`, `createStream`, `createCommands`, `createHistory`, `AiChat` | browser (React)       |
| `ai-ax/client/ui`      | `drive` (state / ui key / action 宣言 / entry model / `shell`)               | どこでも (isomorphic) |
| `ai-ax/hono/r2`, `/d1` | `createR2`, `storage` / `chatLog`, `createChatLog`                           | worker                |
| `ai-ax/const`          | protocol 定数 (path、header 名)                                              | 両方                  |

worker は export した `Server` class を指す `v1` という名前の Durable Object binding を期待し、環境には `AUTH_SECRET`・OAuth の client credential・`ANTHROPIC_API_KEY` が必要。`x(params, config)` と `hono(ai, extra)` の config key は以下。 環境依存の値は全て `(env) => string` の config resolver で渡し、どの環境変数を読むかは app が決める — `domain: (env) => env.AUTH_DOMAIN` は慣例であって強制ではない。`domain` は service 名の後ろに続く host の残り (本番 `.glre.dev`、検証 `-dev.glre.dev`) を返し、その環境の全 service で session cookie を共有する。値の最初の `.` 以降が cookie の domain、`.` より前が環境ごとの cookie 名 suffix になるため、同じ apex の下でも本番と検証の session は混ざらない。`apiKey` も同様に Claude API key の取り出し方で、ai-ax 側に固定の変数名はない。`secret` だけは Auth.js 自身が `AUTH_SECRET` (と `AUTH_URL`) を読む慣例を持つため、省略時はそれに従う。

| key       | type                       | default                                   | 意味                                                |
| --------- | -------------------------- | ----------------------------------------- | --------------------------------------------------- |
| name      | `string`                   | `'x'`                                     | service id。MCP server 名になる                     |
| tree      | `string`                   | 汎用の説明文                              | built-in `get_tree` tool の説明文                   |
| own       | `(at: Peer) => string`     | なし                                      | `path` に持つ file の id。`''` が拒否               |
| adapter   | `(env) => Adapter`         | なし                                      | Auth.js adapter の factory。`getUser` が request を関所する |
| load      | `(at: Saved) => buf`       | なし                                      | `set_file` で file を開くときの snapshot 復元       |
| save      | `(at: Saved, buf) => void` | なし                                      | update の debounce 時の snapshot 保存               |
| ui        | `string[]`                 | `[]`                                      | 揮発 key (末尾 `/` は prefix)。undo / save の対象外 |
| history   | `object`                   | なし                                      | `Y.UndoManager` の追加 option (`captureTimeout` 等) |
| system    | `string`                   | `''`                                      | LLM の system prompt                                |
| model     | `string`                   | `'claude-sonnet-5'`                       | Claude API の model id                              |
| claude    | `string`                   | `'https://api.anthropic.com/v1/messages'` | Claude API の URL。AI Gateway に差し替え可能        |
| maxTokens | `number`                   | `32000`                                   | 応答あたりの max_tokens                             |
| maxTurns  | `number`                   | `10`                                      | pause_turn 継続の上限                               |
| binding   | `string`                   | `'v1'`                                    | Durable Object の binding 名                        |
| host      | `string`                   | request の host                           | Claude API が MCP へ到達する公開 host               |
| endpoint  | `string`                   | `'/api/mcp'`                              | MCP endpoint の path                                |
| relay     | `string`                   | `'/api/llm'`                              | LLM relay の path                                   |
| version   | `string`                   | `'1.0.0'`                                 | MCP server の version 文字列                        |
| salt      | `string`                   | `'authjs.mcp-token.' + name`              | grant jwt の salt。service を分離する               |
| maxAge    | `number`                   | `43200` (12h)                             | grant jwt の寿命 (秒)                               |
| providers | `any[]`                    | Google                                    | Auth.js の provider                                 |
| domain    | `(env) => string`          | なし                                      | service 名の後ろに続く host の残り。cookie を共有   |
| apiKey    | `(env) => string`          | なし                                      | Claude API key の取り出し方                         |
| secret    | `(env) => string`          | `env.AUTH_SECRET`                         | Auth.js / grant jwt secret の取り出し方             |

alias room 名、`act-req` / `act-res` の map 名、anthropic-version は内部 protocol 定数であり、意図的に設定不可。protocol の両端は必ず同時に変わる必要があるため。
