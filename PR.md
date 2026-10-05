# ai-ax: room を user 単位にし、遷移を tree の状態 1 本にする

## 1. 結論

reload の原因は「file を変えると room が変わる」設計でした。room を user 単位に変え、file の開閉を room の中の状態にしました。WebSocket は page を開いている間 1 本のままです。

| 区分 | 内容 |
| --- | --- |
| 確認した | 型検査 (ai-ax / 5 service)。`restore` と router を node 上で実行した結果 |
| 確認していない | ブラウザでの動作。Cloudflare 上の動作。`Server.seat` の実行。`party` / `mcp` / `llm` の実行 |

## 2. 根本の変更: room の定義

room は Durable Object 1 つ、つまり Y.Doc 1 つを指します。

### 変更前

```
browser ─ws─> worker ─ own(sub, path) ─┬─ path なし ─> DO[sub]       tree = 画面の状態
                                       └─ path あり ─> DO[site id]   tree = 画面の状態 + file の中身

file を変える = DO が変わる = Y.Doc が変わる = location.href (reload)
```

### 変更後

```
browser ─ws─> worker ─ session の sub ─> DO[sub]   tree = 画面の状態 + 開いている file の中身

file を変える = 同じ DO の中で中身を入れ替える (set_file)
```

### 対照表

| 項目 | 変更前 | 変更後 |
| --- | --- | --- |
| room 名 | path なしは sub、path ありは site id | 常に sub |
| room の数 | user ごとに 1 + file ごとに 1 | user ごとに 1 |
| 開いている file の置き場 | 接続時の `?path=` と DO storage の `owner` | tree の `file` key と DO storage の `path` |
| file を変える手段 | page reload | server action `set_file` |
| site id の役割 | room 名と file の id の両方 | file の id だけ。`save` と `peer()` に `site` で渡る |
| `own` の意味 | 入れる room 名を返す | その path に持つ file の id を返す。空文字で拒否 |
| 未 login の接続 | `lobby` を設定した room だけ通る | 通らない (401) |
| URL に出る room 名 | `my-room` | `my-room`。sub は URL に出ない |

## 3. tree の 3 層

```
tree (Y.Map)
├─ shell の key        files/ mode folder file bar band expand storage   file をまたいで残る
├─ file ごとの ui key   config.ui のうち shell 以外                       file を開くたび初期値に戻る
└─ file の中身          config.ui に無い key                              snapshot / restore の対象
```

shell の key は `const.ts` の `SHELL` に 1 箇所で定義しています。

## 4. set_file の動き

`set_file({ path, mode, folder })` は組み込みの server action です。`config.save` を持つ `ai` にだけ登録されます。`file` key を書くのはこの action だけです。

```
browser                 DO (Server.seat)                              R2
  │ set_file({ path })     │                                           │
  │───────────────────────>│ 1. own(sub, path) で site id を引く ──────>│ head
  │                        │    空なら「閉じる」扱い                    │
  │                        │ 2. load で開く file の snapshot を読む ───>│ get
  │                        │ 3. 今の file の snapshot を取り save 開始 ─>│ put
  │                        │ 4. 1 つの transaction で                   │
  │                        │    shell 以外の key を全部消す             │
  │                        │    新しい中身を入れる                      │
  │                        │    file / mode / folder を書く             │
  │<── tree の更新 ─────────│                                           │
  │<── action の戻り値 ─────│                                           │
```

3 と 4 の間に await はありません。DO 起動時 (`onLoad`) は storage の `path` で同じ `seat` を呼びます。

`ai.restore(buf, keep)` を `ai.snapshot()` の対として足しました。`keep` に当たらない key を消し、snapshot の中身を複製して入れます。

## 5. 遷移の経路

状態は tree の `mode` / `folder` / `file` の 3 つです。URL はその写しです。

```
click ────────────────┐
戻る / 進む ───────────┼─> go(ai, route) ─┬─ file が変わる   ─> set_file (server)
page load ────────────┘                  ├─ folder がある   ─> open_folder
                                         └─ それ以外        ─> set_mode
                                                  │
                                                  v
AI が tree を書く ──> observer ──────────> tree ──> URL (pushState / replaceState)
```

### URL の文法

| URL | mode | folder | file |
| --- | --- | --- | --- |
| `/` | 空 | 空 | 空 |
| `/?q={mode}` | mode | 空 | 空 |
| `/{path}/` | 空 | path | 空 |
| `/{path}` | 空 | 空 | path |

path があれば `q` は読みません。`/?q=home` は root として読み、`/` に置き換えます。page load と戻る / 進むでは `replaceState`、それ以外は `pushState` を使います。

### page load の順序

```
1. wire(URL の file)              chat の設定など
2. home の URL なら open_folder / set_mode を接続前に local で実行
3. 接続と同期
4. go(URL)                        file が違えば set_file、同じなら open_folder / set_mode
5. synced(file)                   service の hook
6. sync_files                     R2 の一覧を tree へ
7. observer と popstate を登録
```

4 が終わるまで、表示する file は URL から読みます。file の URL では title と editor を描きません。4 の後は tree の `file` を読みます。

### hook の契約

| hook | 呼ばれる時 |
| --- | --- |
| `wire(file)` | page load 時に URL の file で 1 回。以後、開いている file が変わるたび |
| `synced(file)` | その file の中身が tree に載った後。page load 時と、file が変わるたび |

observer は、file を開いたまま `mode` か `folder` が空でなくなったとき、file を閉じます。

## 6. login の必須化

| 入口 | 変更前 | 変更後 |
| --- | --- | --- |
| `/parties/*` (WebSocket) | `lobby` の room は未 login で通る | session が無ければ 401 |
| `/api/mcp` | `lobby` 設定時は grant なしで通る | grant の sub が無ければ 401 |
| `/api/llm` | `lobby` 設定時、path なしは未 login で通る | session が無ければ 401 |

`own` の所有権確認は `mcp` と `llm` に残しています。`own` を設定していない `ai` では確認しません。

## 7. API の増減

| 場所 | 消したもの | 足したもの / 変えたもの |
| --- | --- | --- |
| `ai-ax` (core) | なし | `ai.restore`。組み込み action `set_file` |
| `Config` | `lobby`、`alias` | なし |
| `Saved` | なし | `site` |
| `ai-ax/client` | `client()` の `path` | なし |
| `ai-ax/client/ui` | `applyRoute` `clearRoute` `fileOf` `readRoute` `urlOf` `watchUrl` `runIntent`、型 `Route` `BootRoute`、`ShellSpec.file` | `gotoFile(ai, path, then, input)` (第 1 引数に `ai`)。`bootShell` の戻り値は `{ synced }` |
| `ai-ax/const` | `SUB_HEADER`、`PATH_HEADER` | `SHELL` |
| `Server` | `sub` `grant` `saved` `grantOf` `owner` `remember` `onAct` `onConnect` `isLobby` | `path` `site` `peer` `file` `seat` |
| file | `client/ui/drive/intent.ts` | なし |

`?do={action}&arg={json}` は reload をまたぐための持ち越しでした。reload が無くなったので消しました。`gotoFile` が file を開いた後に続きの action を直接呼びます。

## 8. 影響

### 接続

| 対象 | 変更前 | 変更後 |
| --- | --- | --- |
| file をまたぐ遷移 | reload し、WebSocket を張り直す | reload なし。WebSocket はそのまま |
| AI chat 中の遷移 | reload で stream が切れる | 接続が続く |
| 同じ service の 2 つの tab | file が違えば別の room | 同じ room。片方で file を開くともう片方も同じ file になる |
| 「新しい tab で開く」(同じ service の file) | tab ごとに別の file | 両方の tab がその file になる |
| 未 login | page は描画される。`lobby` 設定時のみ同期 | page は描画される。同期しない |

### 表示

| 対象 | 変更前 | 変更後 |
| --- | --- | --- |
| left bar の状態 (`expand` `bar` `band` `files/` `storage`) | room ごとに別。file を変えると変わる | file をまたいで同じ |
| file ごとの ui key | room ごとに保持 | file を開くたび初期値 |
| undo の履歴 | room ごと | file が変わると browser と server の両方で消す |
| page load 直後の file URL | editor を空の tree で描く | route の適用が済むまで title と editor を描かない |

### file

| 対象 | 変更前 | 変更後 |
| --- | --- | --- |
| 保存の時機 | 更新から 70 秒後、切断時 | 左に加え、file を閉じる / 切り替える時 |
| DO の再起動後 | 接続時の path で load | storage の `path` で load |
| 存在しない path、`own` が空の path | 403 で同期しない | `file` が空になり URL が `/` に置き換わる |
| 切り替えの瞬間に走っている action | reload で止まる | 切り替え後の file に書く |
| server の入れ替え後に届いた browser の書き込み | 起きない | 切り替え後の file に入る |
| 旧 file 単位の DO | 使用中 | 届かない。deploy 時点で直近 70 秒以内の未保存編集はそこに残る |

### AI

| 対象 | 変更前 | 変更後 |
| --- | --- | --- |
| AI が触れる file | prompt 送信時の path の room に固定 | その時に開いている file。`set_file` で自分で開閉できる |
| grant jwt の `path` | room の決定に使う | `own` の所有権確認にだけ使う |
| `peer()` | `{ env, room, sub, path }`。room は sub か site id | `{ env, room, sub, path, site }`。room は sub、path は開いている file |

### URL

| 対象 | 変更前 | 変更後 |
| --- | --- | --- |
| `?do=` | 同期後にその action を実行 | 何もしない |
| `/?q=home` | そのまま残る | `/` に置き換える |
| hash | URL 更新時に引き継ぐ | 変更なし |

## 9. node 上で実行した結果

browser の `location` / `history` と `ai` を置き換えて、`drive/boot.ts` を実行しました。

| 操作 | URL | 履歴 |
| --- | --- | --- |
| `/` を開く (tree に `folder=old` `file=Y` が残っている) | `/` | 書き換えなし |
| folder A を click | `/A/` | push |
| file X を click | `/X` | push |
| X を開いたまま file Z を click | `/Z` | push |
| home を click | `/` | push |
| 戻るで `/Z` | `/Z` | 書き換えなし |
| Z 表示中に AI が folder B を開く | `/B/` | push。file は閉じる |
| `/X` を開く (tree に `mode=recent` `file=Y`) | `/X` | 書き換えなし |
| `/gone` を開く (`own` が空) | `/` | replace |
| `/?q=home` を開く | `/` | replace |
| `set_file` を持たない `ai` で `/A` を開く | `/` | replace |

`core/state.ts` も実行しました。snapshot に ui key が入らないこと、`restore` で shell の key が残り file ごとの ui key が消えること、同じ file を閉じて 2 回開き直しても中身が戻ること、XmlFragment が複製されることを見ています。

## 10. 残っているもの

README 3 つは新しい定義に合わせました。npm への publish はしていません。`designer/src/server.ts` の `LOBBY` 分岐は到達しない code として残っています。
