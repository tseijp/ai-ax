# fix: bundle 済みの workerd で db が起動しない / 同期前の drive 操作が消える (#53)

変更は 6 file で、原因ごとに 2 つのまとまりに分かれます。1 つは server/db の起動、もう 1 つは client/r2 (drive) の boot 前の操作と call の失敗の扱いです。path は `packages/declarative/` からの相対で書きます。

| # | file | 変更 |
| --- | --- | --- |
| 1 | `server/packages/db/…/executor/packages/declarative/sqlite/src/index.tsx` | wa-sqlite の起動 option に `locateFile` を足した |
| 2 | `client/packages/declarative/r2/packages/procedural/share/src/index.ts` | `Local` に `isReady` と `isWaiting` を足した |
| 3 | `client/…/r2/…/compiler/packages/declarative/plan/src/index.tsx` | boot 前の操作を hold する分岐、`boot` の変更、`failed` の追加 |
| 4 | `client/…/r2/…/plan/packages/procedural/share/src/index.ts` | reply を省いた call の返し先を `failed` にした |
| 5 | `client/…/r2/…/plan/packages/declarative/nav/src/index.tsx` | `entered` と `opened` が error を alert に出すようにした |
| 6 | `client/…/r2/packages/declarative/executor/src/index.tsx` | `hold` と `replay` の 2 命令を足した |

---

## 1. server/db: wa-sqlite の起動

### 起きていたこと

wa-sqlite の emscripten グルーは、wasm の場所を決める所で次のように分岐します。

```text
Module(option)
   │
   ├─ option.locateFile がある ──▶ locateFile("wa-sqlite-async.wasm") の戻り値を場所にする
   │
   └─ option.locateFile が無い ──▶ new URL("wa-sqlite-async.wasm", import.meta.url)
                                      │
                                      ├─ import.meta.url が文字列   ──▶ 通る
                                      └─ import.meta.url が undefined ──▶ TypeError: Invalid URL string.
```

ai-ax は `instantiateWasm` だけを渡していたので、下の枝に入っていました。`import.meta.url` は実行のしかたで値が変わります。

| 実行のしかた | `import.meta.url` |
| --- | --- |
| vite dev の runner (`@cloudflare/vite-plugin`) | 文字列 |
| bundle してから workerd で実行 (`wrangler dev --local`、deploy) | `undefined` |

wasm の実体は `instantiateWasm` が `WebAssembly.Module` から直接作るので、ここで決まる場所は読み込みには使われません。場所を決める式が例外を投げることだけが問題でした。

### 変更 (#1)

`SQLiteESMFactory({ instantiateWasm })` を `SQLiteESMFactory({ instantiateWasm, locateFile: (file) => file })` にしました。上の枝に入るので `import.meta.url` を参照しなくなります。この行の上に `@MEMO` を 1 行置いています。

`createSqlite` を通る全ての経路 (Durable Object の `devices()` で作る db と、Worker の fetch の中で作る db) が同じ 1 行を通ります。

---

## 2. client/r2: boot 前の操作と call の失敗

### 起きていたこと

drive の compiler は、statement の名前を `calls` から引いて call 命令を作ります。`calls` は `boot` event でだけ入り、名前が引けない時は命令を 1 つも出しません。`boot` は同期の完了後に dispatch される使い方なので、同期が終わるまでの操作は何も起こさずに終わっていました。

call が reject した時の経路も 2 箇所で切れていました。

```text
call(name, input, reply)
   │
   ├─ reply = [area, type]  ──reject──▶ fire(area, { type, result: null, error })
   │                                     └─ entered / opened は result?.id が無いと [] を返すだけ
   │
   └─ reply = null          ──reject──▶ 誰も受け取らない
```

### 変更後の流れ

```text
          boot 前 (isReady = false)                      boot 後 (isReady = true)
          ─────────────────────────                      ────────────────────────
event ─▶ compile
           │
           ├─ call を使う種類 ─▶ state { isWaiting: true }
           │                    emit hold(event) ─▶ executor が種類ごとに 1 件だけ持つ
           │
           └─ local だけの種類 ─▶ これまでどおり実行

boot  ─▶ state { calls, …, isReady: true, isWaiting: false }
         emit mount ─▶ emit route ─▶ emit replay ─▶ 持っていた event を順に fire
                                                      │
                                                      └─▶ compile (isReady = true) ─▶ call
```

```text
call が reject ─▶ entered / opened / failed ─▶ emit alert(error) ─▶ window.alert
```

### 状態 (#2)

`Local` に `isReady` と `isWaiting` を足し、`EMPTY` の初期値はどちらも `false` です。`isReady` は `boot` を受けたかどうか、`isWaiting` は hold している操作があるかどうかを表します。`localOf(snap)` から読めるので、利用側は接続待ちの表示に使えます。

### compiler の分岐と `boot` (#3)

`plan` の入口に 1 つ分岐を足しました。`isReady` が `false` で、event の種類が `_WAITS` に含まれる時は、その event の plan を実行せずに `state { isWaiting: true }` と `emit hold(event)` の 2 命令を返します。この分岐の上に `@MEMO` を 1 行置いています。

`_WAITS` は call を使う plan の種類を並べた定数で、中身は `route` `back` `mode` `folder` `pick` `select` `open` `entered` `opened` `drop` `create` `rename` `uploaded` `undo` `redo` です。ここに無い種類 (popup の開閉、表示の切り替え、検索、選択など) は boot 前でもこれまでどおり動きます。

`boot` は 2 点変わりました。state に `isReady: true` と `isWaiting: false` を入れることと、`emit route` の後に `emit replay` を足したことです。state 命令は emit より先に反映されるので、`route` と `replay` が fire する event は `isReady = true` の状態で compile されます。

`failed` という plan を足しました。`error` があれば `emit alert(error)` を返し、無ければ何も返しません。

### 返し先の既定値 (#4)

`FAILED = [AREA, 'failed']` を定義し、`named` は reply が `null` の時に `FAILED` を使います。`goto` の中で `calls.file` を直接 call している 1 箇所も同じ扱いにしました。これで drive が出す call は全て返し先を持ちます。定義の上に `@MEMO` を 1 行置いています。

### `entered` と `opened` (#5)

どちらも先頭で `error` を見て、あれば `emit alert(error)` を返します。`error` が無い時の動きは変えていません。この 2 つの上に `@MEMO` を 1 行置いています。

### executor の 2 命令 (#6)

`hold` は受け取った event を `Map` に種類を key にして入れます。同じ種類が続けて来た時は後の 1 件で上書きするので、同期前に同じ button を何度押しても boot 後に実行されるのは 1 回です。`replay` は `Map` の中身を取り出して空にし、種類が最初に来た順に `fire` します。

---

## 利用側から見える変化

server/db は呼び出し方が変わりません。

client/r2 は 3 点変わります。boot 前に dispatch した call を使う操作は、boot の直後に実行されます。drive の call が reject すると、reject の文言がそのまま `window.alert` に出ます。`localOf(snap)` に `isReady` と `isWaiting` が増えます。

---

## 確認したこと

wa-sqlite の起動は、local の workerd (wrangler 4.108.0、workerd 1.20260706.1、compatibility_date 2025-10-08) で変更の前後を比べました。

| 手順 | 変更前 | 変更後 |
| --- | --- | --- |
| bundle 済み workerd で `createSqlite` の pull → open → `select sqlite_version()` | `TypeError: Invalid URL string.` | `[["3.44.0"]]` |
| bundle 済み workerd で `Server` を継承した Durable Object を起動し、`open` statement の後に SQL を 1 回実行 | 行っていない | `{"ok":true,"result":[["sqlite_version()"],["3.44.0"]]}` |
| vite dev の runner で `instantiateWasm` だけを渡して起動 | 成功 (`import.meta.url` は文字列) | 行っていない |

drive は、compile した命令列と、`Source` を差し替えた実行で比べました。

| 入力 | 変更前 | 変更後 |
| --- | --- | --- |
| boot 前の `create` | state 1 件のみ。call も emit も無い | `state { isWaiting: true }` と `emit hold` |
| boot 前の `menu` | 実行される | 実行される |
| boot 前に `create` を 2 回、その後に `boot` | call は 0 件のまま | `set_mode` → `create_file` (1 回) → `sync_files` |
| `error` 付きの `opened` / `entered` | 命令なし | `emit alert(error)` |
| boot 後の `rename` の call の reply | `null` | `["drive", "failed"]` |
| `create_file` が reject | 何も出ない | alert に reject の文言が出る |

`projects/test/hand/smoke.ts` と `projects/test/hand/same.ts` は変更後も全ての軸が通っています。

deploy 環境での確認は行っていません。
