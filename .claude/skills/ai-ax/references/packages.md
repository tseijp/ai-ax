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
├─ client  d/o  ts 70  ▇▇▇  ← y-partyserver
│  ├─ ai  d/o  ts 17  ▇
│  │  ├─ executor  d/e  ts 3  ▇
│  │  │  ├─ device  d/e  ts 16  ▇
│  │  │  │  ├─ voice  d/e  ts 75  ▇▇▇
│  │  │  │  └─ wire  d/e  ts 25  ▇
│  │  │  └─ dom  d/e  ts 189  ▇▇▇▇▇▇▇▇  ← react
│  │  └─ share  p/o  ts 75  ▇▇▇
│  │     └─ compiler  d/c  rs 539  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │        └─ text  p/c  rs 170  ▇▇▇▇▇▇▇
│  ├─ db  d/o  ts 46  ▇▇  ← react
│  │  ├─ executor  d/e  ts 34  ▇▇
│  │  │  ├─ dom  d/e  ts 536  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  ← react
│  │  │  │  └─ touch  p/e  ts 281  ▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  │     └─ ink  p/e  ts 301  ▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  └─ state  d/e  ts 91  ▇▇▇▇
│  │  │     └─ wire  d/e  ts 18  ▇
│  │  └─ share  p/o  ts 105  ▇▇▇▇▇  ← yjs
│  │     └─ compiler  d/c  rs 483  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │        ├─ view  d/c  rs 871  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │        ├─ write  d/c  rs 644  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │        └─ share  p/c  rs 299  ▇▇▇▇▇▇▇▇▇▇▇▇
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
│  │  ├─ entry  d/o  ts 3  ▇
│  │  │  ├─ excel  d/o  ts 11  ▇
│  │  │  │  ├─ compiler  d/c  rs 90  ▇▇▇▇
│  │  │  │  └─ executor  d/e  ts 28  ▇▇
│  │  │  └─ form  d/o  ts 11  ▇
│  │  │     ├─ compiler  d/c  rs 51  ▇▇▇
│  │  │     └─ executor  d/e  ts 24  ▇
│  │  │        └─ dom  d/e  ts 130  ▇▇▇▇▇▇  ← react
│  │  └─ slide  d/o  ts 8  ▇
│  │     ├─ executor  d/e  ts 8  ▇
│  │     │  ├─ board  d/e  ts 158  ▇▇▇▇▇▇▇  ← react
│  │     │  │  └─ gesture  p/e  ts 496  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │     │  └─ stage  d/e  ts 160  ▇▇▇▇▇▇▇  ← react react-dom
│  │     │     └─ anchor  p/e  ts 80  ▇▇▇▇
│  │     ├─ print  p/o  ts 46  ▇▇  ← react
│  │     └─ share  p/o  ts 12  ▇
│  │        └─ compiler  d/c  rs 682  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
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
│  │  └─ pass  d/c  rs 230  ▇▇▇▇▇▇▇▇▇▇
│  ├─ executor  d/e  ts 87  ▇▇▇▇  ← hono
│  │  ├─ auth  d/e  ts 63  ▇▇▇  ← @auth/core @hono/auth-js hono
│  │  ├─ relay  d/e  ts 46  ▇▇  ← @hono/mcp @modelcontextprotocol/sdk hono partyserver
│  │  └─ step  p/e  rs 44  ▇▇
│  └─ share  p/o  rs 17  ▇
├─ server  d/o  ts 144  ▇▇▇▇▇▇  ← y-partyserver
│  ├─ ai  d/o  ts 40  ▇▇
│  │  ├─ compiler  d/c  ts 22  ▇
│  │  │  └─ pass  d/c  rs 268  ▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ executor  d/e  ts 44  ▇▇
│  │  │  ├─ claude  d/e  ts 17  ▇
│  │  │  ├─ sandbox  d/e  ts 20  ▇
│  │  │  │  └─ wrap  p/e  ts 16  ▇
│  │  │  └─ step  p/e  rs 400  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  └─ share  p/o  rs 25  ▇
│  ├─ db  d/o  ts 196  ▇▇▇▇▇▇▇▇
│  │  ├─ compiler  d/c  ts 24  ▇
│  │  │  └─ pass  d/c  rs 73  ▇▇▇
│  │  │     ├─ parse  d/c  rs 331  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     │  ├─ look  d/c  rs 522  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     │  ├─ turn  d/c  rs 351  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     │  │  └─ edit  d/c  rs 868  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     │  │     ├─ image  d/c  rs 523  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     │  │     └─ cast  p/c  rs 193  ▇▇▇▇▇▇▇▇
│  │  │     │  └─ share  p/c  rs 300  ▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     └─ plan  d/c  rs 324  ▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │        └─ emit  p/c  rs 362  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ executor  d/e  ts 92  ▇▇▇▇  ← yjs
│  │  │  ├─ sqlite  d/e  ts 250  ▇▇▇▇▇▇▇▇▇▇  ← wa-sqlite
│  │  │  ├─ tree  d/e  ts 34  ▇▇  ← yjs
│  │  │  └─ step  p/e  rs 513  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     ├─ page  p/e  rs 740  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     └─ tree  p/e  rs 83  ▇▇▇▇
│  │  │        ├─ undo  p/e  rs 570  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │        └─ view  p/e  rs 276  ▇▇▇▇▇▇▇▇▇▇▇▇
│  │  └─ share  p/o  rs 38  ▇▇
│  ├─ r2  d/o  ts 140  ▇▇▇▇▇▇
│  │  ├─ compiler  d/c  ts 26  ▇▇
│  │  │  └─ pass  d/c  rs 56  ▇▇▇
│  │  │     ├─ parse  d/c  rs 285  ▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │     └─ plan  d/c  rs 454  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ executor  d/e  ts 146  ▇▇▇▇▇▇  ← yjs
│  │  │  ├─ step  p/e  rs 190  ▇▇▇▇▇▇▇▇
│  │  │  │  ├─ text  p/e  rs 104  ▇▇▇▇▇
│  │  │  │  └─ tree  p/e  rs 399  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  └─ text  p/e  ts 15  ▇
│  │  └─ share  p/o  rs 97  ▇▇▇▇
│  └─ ui  d/o  ts 36  ▇▇
│     ├─ compiler  d/c  ts 24  ▇
│     │  └─ pass  d/c  rs 66  ▇▇▇
│     │     ├─ parse  d/c  rs 99  ▇▇▇▇
│     │     └─ plan  d/c  rs 579  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│     │        ├─ item  d/c  rs 456  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│     │        ├─ page  d/c  rs 236  ▇▇▇▇▇▇▇▇▇▇
│     │        └─ share  p/c  rs 289  ▇▇▇▇▇▇▇▇▇▇▇▇
│     └─ executor  d/e  ts 39  ▇▇  ← yjs
├─ test  d/o  ts 291  ▇▇▇▇▇▇▇▇▇▇▇▇  ← yjs
│  ├─ sim  d/o  ts 479  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  └─ play  d/o  ts 545  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │     ├─ model  d/o  ts 190  ▇▇▇▇▇▇▇▇
│  │     └─ shelf  d/o  ts 139  ▇▇▇▇▇▇
│  └─ node  p/o  ts 279  ▇▇▇▇▇▇▇▇▇▇▇▇
├─ chore  p/o  ts 359  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ gate  d/o  rs 54  ▇▇▇
│  │  └─ rule  d/o  rs 136  ▇▇▇▇▇▇
│  │     ├─ judge  d/o  rs 365  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │     │  └─ typed  d/o  rs 160  ▇▇▇▇▇▇▇
│  │     ├─ write  d/o  rs 180  ▇▇▇▇▇▇▇▇
│  │     └─ share  p/o  rs 215  ▇▇▇▇▇▇▇▇▇
│  ├─ docs  p/o  ts 241  ▇▇▇▇▇▇▇▇▇▇
│  └─ lite  p/o  rs 205  ▇▇▇▇▇▇▇▇▇
│     ├─ test  d/o  rs 751  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│     │  ├─ scene  d/o  rs 600  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│     │  │  └─ shot  d/o  rs 720  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│     │  └─ store  p/o  rs 157  ▇▇▇▇▇▇▇
│     └─ native  p/o  rs 55  ▇▇▇
│        └─ sqlite  p/o  rs 291  ▇▇▇▇▇▇▇▇▇▇▇▇
└─ share  p/o  ts 97  ▇▇▇▇  ← yjs
   ├─ engine  p/o  ts 86  ▇▇▇▇
   │  ├─ code  p/o  ts 40  ▇▇
   │  │  └─ record  p/o  ts 181  ▇▇▇▇▇▇▇▇
   │  └─ port  p/o  rs 290  ▇▇▇▇▇▇▇▇▇▇▇▇
   │     ├─ code  p/o  rs 293  ▇▇▇▇▇▇▇▇▇▇▇▇
   │     │  ├─ record  p/o  rs 298  ▇▇▇▇▇▇▇▇▇▇▇▇
   │     │  │  ├─ num  p/o  rs 118  ▇▇▇▇▇
   │     │  │  └─ word  p/o  rs 108  ▇▇▇▇▇
   │     │  └─ text  p/o  rs 213  ▇▇▇▇▇▇▇▇▇
   │     │     └─ span  p/o  rs 109  ▇▇▇▇▇
   │     └─ lock  p/o  rs 61  ▇▇▇
   └─ view  p/o  ts 42  ▇▇
      └─ drag  p/o  ts 116  ▇▇▇▇▇
```

## 行数と分岐

| kind | role | ts の package | ts の行 | ts の分岐 (if と ?:) | rs の package | rs の行 | rs の分岐 (if と match) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| declarative | compiler | 6 | 256 | 16 | 26 | 10110 | 773 |
| declarative | executor | 33 | 2938 | 305 | 0 | 0 | 0 |
| declarative | other | 21 | 2561 | 305 | 8 | 2966 | 186 |
| procedural | compiler | 0 | 0 | 0 | 7 | 1913 | 113 |
| procedural | executor | 9 | 1718 | 266 | 11 | 3498 | 199 |
| procedural | other | 18 | 2275 | 249 | 19 | 2695 | 139 |

| area | ts の package | rs の package | declarative の行 | procedural の行 | compiler の行 | executor の行 |
| --- | --- | --- | --- | --- | --- | --- |
| client | 44 | 12 | 6017 | 3363 | 4803 | 3485 |
| core | 5 | 3 | 925 | 211 | 488 | 481 |
| hono | 5 | 3 | 494 | 61 | 257 | 240 |
| server | 19 | 32 | 6785 | 4610 | 6731 | 3948 |
| test | 6 | 0 | 1644 | 279 | 0 | 0 |
| chore | 2 | 13 | 2966 | 1523 | 0 | 0 |
| share | 6 | 8 | 0 | 2052 | 0 | 0 |

## 幅と深さの上位

入口の file を除く。1 つの src に 8 file 以上、深さ 9 以上、package の辺 4 本以上、file 同士の循環は規則の違反。

| package | file | 1 file が使う file の最大 | 1 file を使う file の最大 | 深さ | package の辺 |
| --- | --- | --- | --- | --- | --- |
| ai-ax-chore-lite-test-scene | 7 | 6 | 5 | 4 | 2 |
| ai-ax-client-db-share-compiler-view | 7 | 6 | 6 | 5 | 1 |
| @ai-ax/client-ui-slide-executor-board-gesture | 7 | 5 | 5 | 6 | 3 |
| ai-ax-client-db-share-compiler-write | 7 | 5 | 4 | 5 | 1 |
| ai-ax-client-r2-share-compiler | 7 | 5 | 5 | 4 | 1 |
| ai-ax-server-ui-compiler-pass-plan | 7 | 5 | 3 | 5 | 3 |
| @ai-ax/client-share-view | 7 | 4 | 1 | 3 | 3 |
| @ai-ax/test-sim-play | 7 | 4 | 6 | 3 | 2 |
| ai-ax-client-ui-slide-share-compiler | 7 | 4 | 5 | 5 | 2 |
| ai-ax-server-db-compiler-pass-parse-turn-edit-image | 7 | 4 | 4 | 8 | 1 |
| ai-ax-chore-lite-test | 7 | 3 | 5 | 3 | 3 |
| ai-ax-chore-lite-test-scene-shot | 7 | 3 | 4 | 5 | 1 |

## import される本数の上位

| package | 本数 |
| --- | --- |
| @ai-ax/share | 30 |
| @ai-ax/client-share | 22 |
| ai-ax-share-engine-port | 18 |
| ai-ax-server-db-share | 9 |
| ai-ax-client-share-patch | 8 |
| @ai-ax/client-db-share | 6 |
| ai-ax-server-db-compiler-pass-parse-share | 6 |
| ai-ax-server-r2-share | 6 |
| @ai-ax/client-r2-share | 5 |
| @ai-ax/client-ai-share | 4 |
| ai-ax-chore-gate-rule-share | 4 |
| ai-ax-client-db-share-compiler-share | 3 |
