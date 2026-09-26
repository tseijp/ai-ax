# ai-ax: 5 service 共通の UI/UX と backend 経路を library 側へ引き取る

## 1. この変更の位置づけ

driver / designer / keeper / planner / producer の 5 service は、同じ left bar、同じ drag & drop、同じ AI chat window、同じ driver R2 の file tree、同じ chat 履歴 API を持つ。これまで各 service がそれぞれ実装を抱えていたため、同じ機能が 5 箇所に存在していた。本変更はそれらを ai-ax へ 1 箇所に集約し、service 側には「その service にしかない要件」だけを残す。

集約の判断基準は「アプリ要件を含むかどうか」の一点である。画面部品・gesture・R2 の CRUD・chat 履歴の経路は、どの service でも意味が変わらないため library の側にある。一方で「ホーム / デザイン / ラベル / プラン / プレイリスト」といった node の名前、service ごとの icon と色、どの kind の file を扱うかは、宣言として各 service の `src/` に残る。library と service の接続は、その宣言を渡す declarative code が担う。

あわせて、`src/hono/` 配下の 5 file (auth / claude / llm / mcp / party) が source から失われ `dist` にのみ残っていた状態を解消し、`hono.ts` が実際に解決できる module として復元した。

## 2. module 境界

module は互いを import しない。共有したい実装は、その親 module の中の share module へ置く。module 自体は逐次的な手続きとして扱い、module 同士を混ぜ合わせるのは service 側の declarative code だけである。

```
ai-ax/packages/core/src
├── index.ts  client.ts  server.ts  react.ts  const.ts  types.ts   既存の core
├── hono.ts ─ hono/{auth, claude, llm, mcp, party}.ts              復元した worker 経路
├── r2.ts   ─ r2/{store, routes, utils}.ts                         sub スコープの R2
├── d1.ts   ─ d1/{queries, routes, types}.ts                       chat 履歴の経路
└── ui.ts   ─ ui/
             ├── share/     Icon / Drop / place / 日時 / 一意化     ← ui 内の共有
             ├── gesture/   drag.ts  drop.ts                        reev 由来の基盤
             │              drag/  drop/                            相互に独立
             │              over/                                   ← drag と drop の共有
             ├── chat/      AI chat window
             ├── shell/     left bar / header / band / DriveTree
             └── drive/     driver R2 の tree model と汎用 act
```

`gesture` の内側が既存の構造をそのまま引き継いでいる。`drag/` と `drop/` は互いを参照せず、両者が必要とする「pointer 直下の drop 先を 1 つだけ選び枠線を付ける」処理は `over/` に 1 箇所だけ存在する。同じ関係が ui 全体にも適用され、`chat` と `shell` と `drive` は互いを import せず、共通する Icon や popup の配置計算は `share/` にだけ書かれている。

## 3. 1 本の道

module と service を多数の import で結ぶと、ひとつの経路に触れたときに他の経路へ及ぶ影響を追えなくなる。そこで entry を 1 つに絞り、内部構造を外へ出さない。

```mermaid
flowchart LR
    APP["service の src/\n(宣言と app 要件)"] -->|ai-ax/ui| UI[ui module]
    APP -->|ai-ax/r2| R2[r2 module]
    APP -->|ai-ax/d1| D1[d1 module]
    APP -->|ai-ax, /client, /react, /server, /hono| CORE[core]
```

`ui` の内部では `chat` が `configureChat()`、`drive` が `configureDrive()` という 1 つの関数で service 側の事情を受け取る。`shell` は state を持たず props だけで描画するため、どの service の state 名にも依存しない。

## 4. 追加した entry

| entry | 提供するもの | どの service が何を渡すか |
| --- | --- | --- |
| `ai-ax/ui` | Icon / Drop / Side / SpHead / MainHead / Band / Row / DriveTree / Frame / Main、drag & drop の ref factory、AiChat と AiChatButton、driver R2 の tree model と `syncFiles` `moveFile` `removeFile` `restoreFile` `renameFile` `emptyTrash` `saveFile` `storeFiles` | nav 行の定義、band の card、kind ごとの icon と色、`configureDrive` の endpoint と editor 種別 |
| `ai-ax/r2` | `createR2(bucket)` の sub スコープ CRUD、`storage({ bucket, sub })` の Hono route、`normalize` `mime` `binary` `putObject` | bucket の取り出し方と、request から user を決める関数 |
| `ai-ax/d1` | `chatLog({ db, sub, tables })` の chat 履歴 route と `createChatLog(tables)` の query | D1 の binding、user の決め方、`src/schema.ts` で宣言した chat / talk / tool / habit の table |

`ai-ax/d1` が table を引数で受け取るのは、migration が運用の側の関心であり、各 repository の `src/schema.ts` と `migrations/` に残るべきだからである。drizzle-kit は従来どおり service の schema を読み、ai-ax は query の組み立てだけを担う。

## 5. drive module が持つ file 操作

driver R2 上の 1 file は `files/{path}` という 1 key として tree に載り、`parent` が所属ディレクトリを指す。この形は 5 service で同一なので、entry の生成、同名衝突の `{名前}({番号 n})` による一意化、移動と改名に伴う配下 key の付け替え、ゴミ箱を表す `.trash/` prefix への移動、容量の集計までを `ui/drive` が持つ。

service 側の `src/actions/*.ts` は 1 行の再輸出になる。たとえば `export { moveFile as default } from 'ai-ax/ui'` と書くだけで、その service の MCP tool として `move_file` が立ち上がる。実装は 1 箇所、宣言は service ごとという分担である。

## 6. shell が担う画面骨格

Figma の 5 枚 (driver / designer / keeper / planner / player) に共通して写っている構造だけを shell が持つ。

```
┌─ Side ───────────────┬─ Main ──────────────────────────────────┐
│ brand + minimize     │ MainHead: title / expand button / 操作群│
│                      ├─────────────────────────────────────────┤
│ nav 行               │ Band: 作成カード 4 枚 (SP は縦 1 列)    │
│  └ DriveTree (再帰)  ├─────────────────────────────────────────┤
│                      │ service 固有の本体                      │
│ STORAGE + progress   │                                         │
│ アップグレード       │                                         │
└──────────────────────┴─────────────────────────────────────────┘
      SP では Side が drawer になり、上部に SpHead が出る
```

title の左右に何を置くか、expand button の label を「テンプレート」「プレビュー」「スケッチ」「カレンダー」のどれにするか、band に何の card を並べるかは、すべて service 側から props として渡される。shell はその配置と挙動だけを知っている。

## 7. hono module の復元

`hono.ts` は `./hono/auth` などを import していたが、該当 file が source に存在せず `dist` にのみ残っていた。`dist/hono.js` に含まれる挙動をそのまま source へ戻し、次の 5 file として再構成した。auth は Auth.js の初期化と grant jwt の発行・検証、claude は Claude API への呼び出しと stream の読み取りおよび `pause_turn` の継続、llm は所有権を確かめてから relay する middleware、mcp は tool を登録し Durable Object へ転送する middleware、party は room を `own` の結果へ書き換えて partyserver へ渡す middleware である。認証認可の設計そのものに変更はない。

## 8. 依存

`@material-symbols/svg-400`、`markdown-it`、`drizzle-orm` を optional な peer dependency として追加した。icon は `?raw` で inline する既存の方式を引き継いでいる。`ui/style.css` に gesture の 3 つの css をまとめたので、service 側は `@import 'ai-ax/ui/style.css'` の 1 行で drag ghost と drop 枠線の見た目を得る。
