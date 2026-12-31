# package tree (生存性の定性化)

コードから生成した file。直接は編集しない。

`guidelines.md` の命令と 1 行ずつ対応する。右の列はコードから取った根拠で、「判定なし」は機械でまだ確かめていない命令。

## プロシージャ分離

| 命令 | 判定 |
| --- | --- |
| アプリケーション要件ではないコードはすべて src 直下ではなく packages に package 分離してください | 違反 0 件 (規則 3 種: is in a directory under src / must not leave src / files under src over) |
| 宣言的な declarative code で 逐次的な procedural code を一覧化してください | 違反 0 件 (規則 1 種: is not an entry) |
| packages 分離したファイルから大量に export するとたくさんの道で繋がってしまいスパゲッティコードになります | 違反 0 件 (規則 2 種: edges over / children over) |
| packages が他の packages を import しないように 分離した packages は互いに独立を保ってください | 違反 0 件 (規則 4 種: must not import / share has / share must be /  imports ) |
| package 1 つが利用する packages は packages/{declarative \| procedural}/{パッケージ名}/src/ に分割してください | 違反 0 件 (規則 3 種: place must be / packages deep over / two packages have this name) |
| declarative / procedural の package 間の通信は全て `type Json = number \| string \| boolean \| null \| Json[] \| { [k: string]: Json };` または binary のみを引数とし、関数の受け渡しを禁止する | 違反 0 件 (規則 1 種: a function passed) |

## コンパイラ分離

| 命令 | 判定 |
| --- | --- |
| 入力された logical な命令を physical な命令の列に変える compiler と、physical な命令だけを実行する executor に分離してください | 違反 0 件 (規則 1 種: compiler and executor are in one memory) |
| sqlite 自身も、SQL を bytecode に変える compiler (parser → code generator → virtual machine) と、その下の storage engine (b-tree → pager → os interface) に分かれています | 判定なし |
| 例で例えると、`カレーを飲む` というのが logical な命令で、compiler が実際に体を動かすための physical な命令を生成します | 判定なし |
| 全体のコードの流れが b-tree のように、root の packages から処理の順番に分離し、leaf の packages では実行順で sort されるようにしてください | 違反 0 件 (規則 1 種: files import each other) |
| 宣言的な declarative code のみを llm に見せて実装できるように、declarative と procedural を分けてください | 判定なし |
| compiler と executor の package 間の通信は全て binary code のみでデータフローの命令指示を通信してください | 違反 0 件 (規則 2 種: joins typescript by no wasm / wasm entries over) |

## 規則の違反

0 件。規則は packages/procedural/chore/packages/declarative/gate/packages/declarative/rule/packages/declarative/judge が package tree から判定し、1 件でもあれば pkg、wasm、cargo build は error で終わる。

```text
なし
```

## package tree

`名前  kind/role  行数  ← 外部の package`。kind は d = declarative、p = procedural。role は c = compiler、e = executor、o = その他。▇ 1 つが 25 行。ts は package.json、rs は Cargo.toml を持つ package。同じ名前が declarative と procedural の両方にあるものは | で並べる。

```text
├─ client  d/o  ts 112  ▇▇▇▇▇  ← y-partyserver
│  ├─ ai  d/o  ts 17  ▇
│  │  ├─ executor  d/e  ts 3  ▇
│  │  │  ├─ device  d/e  ts 16  ▇
│  │  │  │  ├─ voice  d/e  ts 79  ▇▇▇▇
│  │  │  │  └─ wire  d/e  ts 25  ▇
│  │  │  └─ dom  d/e  ts 189  ▇▇▇▇▇▇▇▇  ← react
│  │  └─ share  p/o  ts 76  ▇▇▇▇
│  │     └─ compiler  d/c  rs 570  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │        └─ text  p/c  rs 170  ▇▇▇▇▇▇▇
│  ├─ db  d/o  ts 46  ▇▇  ← react
│  │  ├─ executor  d/e  ts 34  ▇▇
│  │  │  ├─ dom  d/e  ts 563  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  ← react react-dom
│  │  │  │  └─ touch  p/e  ts 327  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  │     └─ ink  p/e  ts 301  ▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  └─ state  d/e  ts 93  ▇▇▇▇
│  │  │     └─ wire  d/e  ts 18  ▇
│  │  └─ share  p/o  ts 108  ▇▇▇▇▇  ← yjs
│  │     └─ compiler  d/c  rs 474  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │        ├─ view  d/c  rs 893  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │        ├─ write  d/c  rs 662  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │        └─ share  p/c  rs 300  ▇▇▇▇▇▇▇▇▇▇▇▇
│  │           └─ text  p/c  rs 300  ▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ r2  d/o  ts 15  ▇
│  │  ├─ executor  d/e  ts 3  ▇
│  │  │  ├─ device  d/e  ts 20  ▇
│  │  │  │  ├─ route  d/e  ts 72  ▇▇▇
│  │  │  │  └─ gesture  p/e  ts 337  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  │     └─ zip  p/e  ts 42  ▇▇
│  │  │  └─ dom  d/e  ts 208  ▇▇▇▇▇▇▇▇▇  ← react
│  │  │     └─ rows  p/e  ts 150  ▇▇▇▇▇▇
│  │  └─ share  p/o  ts 65  ▇▇▇
│  │     └─ compiler  d/c  rs 674  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ ui  d/o  ts 4  ▇
│  │  ├─ form  d/o  ts 11  ▇
│  │  │  ├─ compiler  d/c  rs 51  ▇▇▇
│  │  │  └─ executor  d/e  ts 24  ▇
│  │  │     └─ dom  d/e  ts 136  ▇▇▇▇▇▇  ← react
│  │  └─ slide  d/o  ts 8  ▇
│  │     ├─ executor  d/e  ts 8  ▇
│  │     │  ├─ board  d/e  ts 158  ▇▇▇▇▇▇▇  ← react
│  │     │  │  └─ gesture  p/e  ts 508  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │     │  └─ stage  d/e  ts 160  ▇▇▇▇▇▇▇  ← react react-dom
│  │     │     └─ anchor  p/e  ts 80  ▇▇▇▇
│  │     ├─ print  p/o  ts 46  ▇▇  ← react
│  │     └─ share  p/o  ts 12  ▇
│  │        └─ compiler  d/c  rs 715  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  └─ share  p/o  ts 38  ▇▇  ← react
│     ├─ patch  p/o  rs 73  ▇▇▇
│     └─ view  p/o  ts 300  ▇▇▇▇▇▇▇▇▇▇▇▇  ← react
│        ├─ area  p/o  ts 122  ▇▇▇▇▇  ← react
│        └─ drop  p/o  ts 71  ▇▇▇
├─ core  d/o  ts 134  ▇▇▇▇▇▇  ← yjs
│  ├─ compiler  d/c  ts 133  ▇▇▇▇▇▇  ← zod
│  │  └─ pass  d/c  rs 355  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ executor  d/e  ts 80  ▇▇▇▇
│  │  ├─ tree  d/e  ts 113  ▇▇▇▇▇  ← yjs
│  │  │  └─ wire  d/e  ts 109  ▇▇▇▇▇  ← yjs
│  │  └─ step  p/e  rs 179  ▇▇▇▇▇▇▇▇
│  └─ share  p/o  rs 32  ▇▇
├─ hono  d/o  ts 41  ▇▇  ← hono
│  ├─ compiler  d/c  ts 27  ▇▇
│  │  └─ pass  d/c  rs 240  ▇▇▇▇▇▇▇▇▇▇
│  ├─ executor  d/e  ts 87  ▇▇▇▇  ← hono
│  │  ├─ auth  d/e  ts 63  ▇▇▇  ← @auth/core @hono/auth-js hono
│  │  ├─ relay  d/e  ts 53  ▇▇▇  ← @hono/mcp @modelcontextprotocol/sdk hono partyserver
│  │  └─ step  p/e  rs 44  ▇▇
│  └─ share  p/o  rs 17  ▇
├─ server  d/o  ts 153  ▇▇▇▇▇▇▇  ← y-partyserver
│  ├─ ai  d/o  ts 40  ▇▇
│  │  ├─ compiler  d/c  ts 22  ▇
│  │  │  └─ pass  d/c  rs 268  ▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ executor  d/e  ts 44  ▇▇
│  │  │  ├─ claude  d/e  ts 17  ▇
│  │  │  ├─ sandbox  d/e  ts 20  ▇
│  │  │  │  └─ wrap  p/e  ts 16  ▇
│  │  │  └─ step  p/e  rs 400  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  └─ share  p/o  rs 25  ▇
│  ├─ db  d/o  ts 217  ▇▇▇▇▇▇▇▇▇
│  │  ├─ compiler  d/c  ts 24  ▇
│  │  │  └─ pass  d/c  rs 73  ▇▇▇
│  │  │     ├─ parse  d/c  rs 330  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     │  ├─ look  d/c  rs 509  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     │  ├─ turn  d/c  rs 396  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     │  │  └─ edit  d/c  rs 881  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     │  │     ├─ image  d/c  rs 524  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     │  │     └─ cast  p/c  rs 202  ▇▇▇▇▇▇▇▇▇
│  │  │     │  └─ share  p/c  rs 300  ▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     └─ plan  d/c  rs 323  ▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │        └─ emit  p/c  rs 369  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ executor  d/e  ts 83  ▇▇▇▇  ← yjs
│  │  │  ├─ sqlite  d/e  ts 250  ▇▇▇▇▇▇▇▇▇▇  ← wa-sqlite
│  │  │  ├─ tree  d/e  ts 34  ▇▇  ← yjs
│  │  │  └─ step  p/e  rs 507  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     ├─ page  p/e  rs 692  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     └─ tree  p/e  rs 83  ▇▇▇▇
│  │  │        ├─ undo  p/e  rs 655  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │        └─ view  p/e  rs 276  ▇▇▇▇▇▇▇▇▇▇▇▇
│  │  └─ share  p/o  rs 38  ▇▇
│  ├─ r2  d/o  ts 242  ▇▇▇▇▇▇▇▇▇▇
│  │  ├─ compiler  d/c  ts 26  ▇▇
│  │  │  └─ pass  d/c  rs 56  ▇▇▇
│  │  │     ├─ parse  d/c  rs 280  ▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     └─ plan  d/c  rs 466  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ executor  d/e  ts 154  ▇▇▇▇▇▇▇  ← yjs
│  │  │  ├─ step  p/e  rs 191  ▇▇▇▇▇▇▇▇
│  │  │  │  ├─ text  p/e  rs 104  ▇▇▇▇▇
│  │  │  │  └─ tree  p/e  rs 394  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  └─ text  p/e  ts 15  ▇
│  │  └─ share  p/o  rs 97  ▇▇▇▇
│  └─ ui  d/o  ts 36  ▇▇
│     ├─ compiler  d/c  ts 24  ▇
│     │  └─ pass  d/c  rs 66  ▇▇▇
│     │     ├─ parse  d/c  rs 159  ▇▇▇▇▇▇▇
│     │     └─ plan  d/c  rs 780  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│     │        ├─ edit  d/c  rs 12  ▇
│     │        │  ├─ item  d/c  rs 467  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│     │        │  └─ page  d/c  rs 218  ▇▇▇▇▇▇▇▇▇
│     │        ├─ turn  d/c  rs 184  ▇▇▇▇▇▇▇▇
│     │        └─ share  p/c  rs 300  ▇▇▇▇▇▇▇▇▇▇▇▇
│     └─ executor  d/e  ts 39  ▇▇  ← yjs
├─ test  d/o  ts 371  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  ← yjs
│  ├─ sim  d/o  ts 674  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  └─ play  d/o  ts 687  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │     ├─ model  d/o  ts 402  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │     └─ shelf  d/o  ts 169  ▇▇▇▇▇▇▇
│  └─ node  p/o  ts 409  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
├─ chore  p/o  ts 388  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ gate  d/o  rs 55  ▇▇▇
│  │  └─ rule  d/o  rs 140  ▇▇▇▇▇▇
│  │     ├─ judge  d/o  rs 366  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │     │  └─ typed  d/o  rs 308  ▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │     ├─ write  d/o  rs 180  ▇▇▇▇▇▇▇▇
│  │     └─ share  p/o  rs 215  ▇▇▇▇▇▇▇▇▇
│  ├─ docs  p/o  ts 250  ▇▇▇▇▇▇▇▇▇▇
│  └─ lite  p/o  rs 205  ▇▇▇▇▇▇▇▇▇
│     ├─ test  d/o  rs 747  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│     │  ├─ scene  d/o  rs 600  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│     │  │  └─ shot  d/o  rs 859  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│     │  └─ store  p/o  rs 141  ▇▇▇▇▇▇
│     └─ native  p/o  rs 65  ▇▇▇
│        └─ sqlite  p/o  rs 291  ▇▇▇▇▇▇▇▇▇▇▇▇
└─ share  p/o  ts 101  ▇▇▇▇▇  ← yjs
   ├─ engine  p/o  ts 86  ▇▇▇▇
   │  ├─ code  p/o  ts 40  ▇▇
   │  │  └─ record  p/o  ts 186  ▇▇▇▇▇▇▇▇
   │  └─ port  p/o  rs 290  ▇▇▇▇▇▇▇▇▇▇▇▇
   │     ├─ code  p/o  rs 293  ▇▇▇▇▇▇▇▇▇▇▇▇
   │     │  ├─ record  p/o  rs 298  ▇▇▇▇▇▇▇▇▇▇▇▇
   │     │  │  ├─ num  p/o  rs 118  ▇▇▇▇▇
   │     │  │  └─ word  p/o  rs 108  ▇▇▇▇▇
   │     │  └─ text  p/o  rs 213  ▇▇▇▇▇▇▇▇▇
   │     │     └─ span  p/o  rs 109  ▇▇▇▇▇
   │     └─ lock  p/o  rs 61  ▇▇▇
   └─ view  p/o  ts 42  ▇▇
      └─ drag  p/o  ts 119  ▇▇▇▇▇
```
