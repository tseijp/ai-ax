# aiax

AI Agent Experience (AI/AX) library for Hono + Cloudflare.

人間のための UI/UX と、LLM のための AI/AX を、1 つの操作面として実装するための library。
AI を特別扱いして専用画面を作るのではなく、AI を読者の一人として扱う。
画面を見る人間と、木構造を観測する LLM は、同じ状態を読み、同じ操作 (act) で書く。
aiax はそのために必要な server 側の接続部 — 認証、認可、realtime 同期、MCP、LLM 中継 — を Hono middleware として提供する。

## 0. 思想

web は人間が操作する前提で UI/UX を積み上げてきた。
そこへ LLM の操作経路を後付けすると、認証認可と操作面が人間用と AI 用の二重になり、どちらかが必ず壊れる。
aiax は操作の最小単位 act を 1 度だけ宣言させ、UI の click と MCP tool 呼び出しを同じ act に合流させる。
状態は yjs の単一の木であり、人間には画面として、LLM には get_tree の観測結果として、同じ木が見える。

```mermaid
flowchart TB
    UI[UI/UX<br>人間の click] -->|同じ act| ACT[act 宣言<br>1 機能 1 file]
    AX[AI/AX<br>LLM の tool 呼び出し] -->|同じ act| ACT
    ACT <-->|読み書き| TREE[yjs Y.Map 'tree'<br>全状態 = 単一の木]
    TREE -->|画面として| UI
    TREE -->|get_tree として| AX
```

## 1. 全体構成

前提は Hono + Cloudflare Workers。realtime 同期は partyserver (Durable Objects)、認証は Auth.js、LLM は Claude API の MCP connector。

```mermaid
flowchart LR
    B[Browser<br>React UI] -->|session cookie| W[Hono Worker<br>aiax middleware]
    C[Claude API] -->|grant jwt| W
    W -->|/api/llm| C
    W -->|認可済み room 名<br>x-user-sub header| DO[Durable Object<br>y-partyserver Y.Doc]
    B <-->|websocket 同期| DO
    W --> D1[(D1<br>Auth.js tables)]
    W --> R2[(R2<br>所有権 = key prefix)]
```

worker には 4 つの middleware を並べるだけでよい。

```ts
const ax = createAiax({ name: 'demo', own: ownSelf(), database: (e) => e.my_d1_demo, system: PROMPT })
const app = new Hono().use('*', ax.auth()).use('/parties/*', ax.party()).all('/api/mcp', ax.mcp()).post('/api/llm', ax.llm())
```

## 2. 認証と認可

credential は 2 種類だけ。どちらも AUTH_SECRET で署名された jwt であり、平文の user id が network を渡ることはない。

| 経路                       | credential                     | 発行                              | 検証                            |
| -------------------------- | ------------------------------ | --------------------------------- | ------------------------------- |
| Browser → Worker           | session cookie (Auth.js jwt)   | /api/auth (Google OAuth)          | userSub()                       |
| Claude → Worker (/api/mcp) | grant jwt ({ sub, path }, 12h) | llm middleware が認可後に mint    | readGrant()                     |
| Worker → Durable Object    | DO 名 + x-user-sub header      | worker が認可済みの値で必ず上書き | DO へは worker binding 経由のみ |

認可は own resolver という 1 つの関数に集約される。

```ts
type Own = (env: any, sub: string, path: string) => Promise<string> | string
```

「誰 (sub) が、何 (path) に対して、どの部屋 (room) を得るか」を返す。空文字は拒否。
所有の定義は service ごとに異なるため、resolver の実装は自由に差し替えられる。

```ts
ownSite((env) => env.my_r2_driver)
// R2 head(`${sub}/${path}`) の customMetadata.site が room。file を所有していれば editor の部屋が開く

ownSelf()
// room = sub。認証した本人の部屋だけが開く。start page や個人 app 向け

const ownGroup: Own = async (env, sub, path) => {
        const [row] = await drizzle(env.my_d1).select().from(members).where(...)
        return row ? row.roomId : ''
}
// D1 の所属 table を引く resolver も同じ型で書ける
```

## 3. 認可の流れ

```mermaid
sequenceDiagram
    autonumber
    participant Browser
    participant Worker
    participant Resolver as own resolver
    participant ClaudeAPI
    participant MCP as Worker /api/mcp
    participant DO as Durable Object

    Browser->>Worker: POST /api/llm { path, prompt } (session cookie)
    Worker->>Resolver: own(env, sub, path)
    alt room = '' (所有なし)
        Worker-->>Browser: 401 / 403
    else room あり
        Worker->>ClaudeAPI: messages + mcp_servers<br>(authorization_token = grant jwt { sub, path })
        ClaudeAPI->>MCP: MCP request (Authorization: Bearer grant)
        MCP->>MCP: readGrant (復号失敗 / 期限切れ → 401)
        MCP->>Resolver: own(env, sub, path)
        alt room = ''
            MCP-->>ClaudeAPI: 403
        else room あり
            MCP->>DO: getServerByName(binding, room) へ act 転送
            DO-->>Browser: 実行結果を websocket で realtime 同期
            DO-->>MCP: act の戻り値
            MCP-->>ClaudeAPI: MCP response
            ClaudeAPI-->>Worker: stream 応答
            Worker-->>Browser: text stream 中継
        end
    end
```

grant jwt は llm middleware が turn ごとに mint し、Claude API がそのまま /api/mcp へ運ぶ。
LLM は token の中身を選べず、書き換えれば署名が壊れる。
つまり LLM が操作できる部屋は「その瞬間に認可された 1 部屋」だけに封じられる。

## 4. room の決定規則

room 名は client にも LLM にも決めさせない。必ず own resolver の結果を使う。

- browser は 'my-room' という alias で接続してよい。party middleware が own の結果へ書き換えて DO へ渡す
- room 名を URL に持つ設計 (editor 型) では、URL の room と own の結果の一致を検査し、不一致は 403
- websocket・MCP どちらの経路でも x-user-sub / x-user-path header は worker が認可済みの値で上書きするため、外部から偽装できない
- lobby は唯一の例外。匿名で触れる demo 部屋を 1 つだけ開けられる。設定しなければ全経路で認証必須

## 5. act

act は「UI handler が呼ぶ関数」と「MCP tool」の両方になる操作の最小単位。

```ts
export const placeMark = action<{ cell: number }, string>(() => import('./actions/place-mark'), 'both', {
        name: 'place_mark',
        description: '空いているマスに現在の手番の印を置く',
        input: { cell: z.number().describe('マス番号 0-8') },
})
```

- 宣言から MCP tool (name / description / zod inputSchema) が自動生成される
- 第 1 引数は `() => import('./actions/xxx')` の dynamic import でも、実装関数そのものでもよい (bundle を分けたい service は前者、1 file で書きたい app は後者)
- side は 3 値。both = yjs を書くだけ (どちら側でも実行可)、client = browser API が要る (server から呼ばれると yjs 上の act-req / act-res で接続中 browser へ委譲)、server = DO 専用
- 人間の click も LLM の tool 呼び出しも同じ act 関数に到達するため、実装した全機能を LLM が操作・観測できる

## 6. LLM 中継

/api/llm は「認可 → grant mint → Claude API 呼び出し → text stream 中継」を行う。

- mcp_servers に自 host の /api/mcp と grant jwt を設定して Claude API を呼ぶ
- stop_reason が pause_turn の間は messages を積み直して継続する (MCP tool 呼び出しを跨ぐ)
- tool 呼び出しは `[tool] name`、終端に `[usage] input/output tokens` を stream へ流す

## 7. API

### createAiax(config)

| key       | 型                  | 既定値                                  | 説明                                                           |
| --------- | ------------------- | --------------------------------------- | -------------------------------------------------------------- |
| name      | string              | 必須                                    | service id。MCP server 名になる                                |
| own       | Own                 | 必須                                    | 認可 resolver。(env, sub, path) → room。'' で拒否              |
| database  | (env) => D1Database | なし                                    | Auth.js の DrizzleAdapter に渡す D1。省略時は adapter なし jwt |
| lobby     | string              | なし                                    | 匿名で開放する demo room。省略時は全経路で認証必須             |
| alias     | string              | 'my-room'                               | 「自分の部屋」を指す接続 room 名。own の結果へ書き換えられる   |
| system    | string              | ''                                      | LLM の system prompt                                           |
| model     | string              | 'claude-sonnet-5'                       | Claude API の model id                                         |
| claude    | string              | 'https://api.anthropic.com/v1/messages' | Claude API の URL (AI Gateway 経由に差し替え可)                |
| maxTokens | number              | 32000                                   | 1 応答の max_tokens                                            |
| maxTurns  | number              | 10                                      | pause_turn 継続の上限回数                                      |
| binding   | string              | 'v1'                                    | Durable Object binding 名                                      |
| endpoint  | string              | '/api/mcp'                              | MCP endpoint の path                                           |
| version   | string              | '1.0.0'                                 | MCP server の version 表記                                     |
| salt      | string              | 'authjs.mcp-token'                      | grant jwt の salt (service ごとの分離)                         |
| maxAge    | number              | 43200 (12h)                             | grant jwt の有効秒数                                           |
| cookie    | { apex, services }  | なし                                    | subdomain 間で session cookie を共有する service 群            |
| providers | any[]               | Google                                  | Auth.js providers の差し替え                                   |

戻り値は `{ auth, party, mcp, llm }` の 4 middleware factory。
x-user-sub / x-user-path の header 名と anthropic-version は library 内部の protocol 定数であり、config では変えられない (両端が同時に変わる必要があるため)。

### 個別 export

| export                                                     | file      | 説明                                                            |
| ---------------------------------------------------------- | --------- | --------------------------------------------------------------- |
| action / actions / init / serve / grantOf / side           | act.ts    | act system。宣言と登録簿、act-req/act-res の配線、DO 側の受け口 |
| auth / userSub / signGrant / readGrant / ownSite / ownSelf | auth.ts   | 認証と認可の素材。Auth.js 設定、grant jwt、own preset           |
| party                                                      | party.ts  | websocket 経路の認可と room 書き換え・DO 転送                   |
| mcp                                                        | mcp.ts    | grant 検証・認可・act の MCP tool 化・DO への act 転送          |
| llm                                                        | llm.ts    | Claude API 中継 stream (認可 → mint → converse)                 |
| callClaude / relay / converse                              | claude.ts | Claude API 呼び出しと stream の逐次処理・turn 継続              |

## 8. 適用パターン

[Hono and React realtime app](https://zenn.dev/jp/articles) の template がそのまま前提環境になる。
記事の authMiddleware / myMiddleware を ax.auth() / ax.party() に差し替え、/api/mcp と /api/llm の 2 行を足すと、realtime app が AI/AX 対応になる。

| 型          | own             | lobby | room              | 例                              |
| ----------- | --------------- | ----- | ----------------- | ------------------------------- |
| 個人 app 型 | ownSelf()       | なし  | sub (本人の部屋)  | driver, projects/demo           |
| editor 型   | ownSite(bucket) | 任意  | file の site id   | designer ほか 8 editor services |
| group 型    | 自作 (D1 join)  | 任意  | 所属 group の部屋 | 将来の collaboration            |

## 9. これから — 初期化動線の吸収

Y.Doc の初期化は「browser で作る (公開閲覧の hydrate)」「DO で作る (draft の復元・demo の投入)」「空から作る (seed)」の 3 経路が排他で並び、ここが service 実装の最も複雑な場所になっている。
aiax は現時点で境界の契約 (認証認可・room 決定・act 転送) だけを持ち、初期化は service 側に残している。
次の段階で、実行場所 (client / worker / DO) と経路 (view / edit / lobby) の場合分けを宣言で表現する boot / persist API をこの library へ吸収する。

## 10. 攻撃面と防御

| 攻撃                                           | 防御                                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------------ |
| MCP client が room 名を引数で自由指定する      | tool 引数に room を持たせない。room は grant の sub/path から own が決定 |
| 他人の path で grant を得る                    | mint 前に own で所有を検査。mcp 側でも同じ own で再検査する二重化        |
| 期限切れ / 改竄された grant                    | AUTH_SECRET + salt 付き jwt。復号できなければ sub が空になり 401         |
| x-user-sub header の偽装                       | worker が認可済みの値で必ず上書きしてから DO へ渡す                      |
| DO への直接アクセス                            | DO は worker binding 経由でのみ到達可能。公開 URL を持たない             |
| 破壊的 act (公開データの書き換え)              | act 実行の直前に own で再認可する実装を service 側で足せる (designer 例) |
| 認可の掏り替え (client が接続後に path を変更) | grant は { sub, path } 固定。別 path は別 grant の再発行が要る           |

## License

MIT
