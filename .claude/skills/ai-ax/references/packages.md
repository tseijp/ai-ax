# package の木

コードから生成した file。直接は編集しない。

## 規則の違反

0 件。規則は packages/procedural/chore/packages/declarative/gate/packages/declarative/rule/packages/declarative/judge が木から判定し、1 件でもあれば pkg、wasm、cargo build は error で終わる。

```text
なし
```

## 木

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
│  │  │  ├─ dom  d/e  ts 536  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  ← react
│  │  │  │  └─ touch  p/e  ts 281  ▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  │     └─ ink  p/e  ts 301  ▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  └─ state  d/e  ts 92  ▇▇▇▇
│  │  │     └─ wire  d/e  ts 18  ▇
│  │  └─ share  p/o  ts 105  ▇▇▇▇▇  ← yjs
│  │     └─ compiler  d/c  rs 483  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │        ├─ view  d/c  rs 871  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │        ├─ write  d/c  rs 656  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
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
├─ core  d/o  ts 135  ▇▇▇▇▇▇  ← yjs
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
├─ chore  p/o  ts 383  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ gate  d/o  rs 55  ▇▇▇
│  │  └─ rule  d/o  rs 140  ▇▇▇▇▇▇
│  │     ├─ judge  d/o  rs 366  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │     │  └─ typed  d/o  rs 308  ▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │     ├─ write  d/o  rs 180  ▇▇▇▇▇▇▇▇
│  │     └─ share  p/o  rs 215  ▇▇▇▇▇▇▇▇▇
│  ├─ docs  p/o  ts 241  ▇▇▇▇▇▇▇▇▇▇
│  └─ lite  p/o  rs 205  ▇▇▇▇▇▇▇▇▇
│     ├─ test  d/o  rs 744  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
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

## 行数と分岐

| kind | role | ts の package | ts の行 | ts の分岐 (if と ?:) | rs の package | rs の行 | rs の分岐 (if と match) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| declarative | compiler | 6 | 256 | 16 | 27 | 10607 | 794 |
| declarative | executor | 32 | 2927 | 311 | 0 | 0 | 0 |
| declarative | other | 19 | 3380 | 436 | 8 | 3252 | 196 |
| procedural | compiler | 0 | 0 | 0 | 7 | 1941 | 119 |
| procedural | executor | 9 | 1730 | 269 | 11 | 3525 | 202 |
| procedural | other | 18 | 2442 | 265 | 19 | 2689 | 137 |

| area | ts の package | rs の package | declarative の行 | procedural の行 | compiler の行 | executor の行 |
| --- | --- | --- | --- | --- | --- | --- |
| client | 41 | 11 | 6014 | 3377 | 4790 | 3480 |
| core | 5 | 3 | 925 | 211 | 488 | 481 |
| hono | 5 | 3 | 511 | 61 | 267 | 247 |
| server | 19 | 34 | 7417 | 4664 | 7259 | 3974 |
| test | 6 | 0 | 2303 | 409 | 0 | 0 |
| chore | 2 | 13 | 3252 | 1541 | 0 | 0 |
| share | 6 | 8 | 0 | 2064 | 0 | 0 |

## 幅と深さの上位

入口の file を除く。1 つの src に 8 file 以上、深さ 9 以上、package の辺 4 本以上、file 同士の循環は規則の違反。

| package | file | 1 file が使う file の最大 | 1 file を使う file の最大 | 深さ | package の辺 |
| --- | --- | --- | --- | --- | --- |
| ai-ax-chore-lite-test-scene | 7 | 6 | 5 | 4 | 2 |
| ai-ax-client-db-share-compiler-view | 7 | 6 | 6 | 5 | 1 |
| @ai-ax/client-ui-slide-executor-board-gesture | 7 | 5 | 5 | 6 | 3 |
| @ai-ax/test | 7 | 5 | 3 | 1 | 3 |
| ai-ax-client-db-share-compiler-write | 7 | 5 | 4 | 5 | 1 |
| ai-ax-client-r2-share-compiler | 7 | 5 | 5 | 4 | 1 |
| ai-ax-server-db-executor-step-tree-undo | 7 | 5 | 4 | 6 | 1 |
| ai-ax-server-ui-compiler-pass-plan | 7 | 5 | 4 | 5 | 3 |
| @ai-ax/client-share-view | 7 | 4 | 1 | 3 | 3 |
| @ai-ax/test-sim-play | 7 | 4 | 6 | 3 | 2 |
| ai-ax-client-ai-share-compiler | 7 | 4 | 5 | 4 | 2 |
| ai-ax-client-ui-slide-share-compiler | 7 | 4 | 5 | 5 | 2 |

## import される本数の上位

| package | 本数 |
| --- | --- |
| @ai-ax/share | 32 |
| @ai-ax/client-share | 20 |
| ai-ax-share-engine-port | 18 |
| ai-ax-server-db-share | 9 |
| ai-ax-client-share-patch | 7 |
| @ai-ax/client-db-share | 6 |
| ai-ax-server-db-compiler-pass-parse-share | 6 |
| ai-ax-server-r2-share | 6 |
| @ai-ax/client-r2-share | 5 |
| ai-ax-server-ui-compiler-pass-plan-share | 5 |
| @ai-ax/client-ai-share | 4 |
| ai-ax-chore-gate-rule-share | 4 |
