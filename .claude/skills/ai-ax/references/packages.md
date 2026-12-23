# package の木

コードから生成した file。直接は編集しない。

## 木

`名前  kind/role  ts と rs の行数  ← 外部の package`。kind は d = declarative、p = procedural。role は c = compiler、e = executor、o = その他。▇ 1 つが 25 行。ts は package.json、rs は Cargo.toml を持つ package。同じ名前が declarative と procedural の両方にあるものは | で並べる。

```text
├─ client  d/o  ts 34  ▇▇  ← y-partyserver
│  ├─ ai  d/o  ts 18  ▇
│  │  ├─ executor  d/e  ts 21  ▇
│  │  │  ├─ dom  d/e  ts 170  ▇▇▇▇▇▇▇  ← react
│  │  │  ├─ voice  d/e  ts 76  ▇▇▇▇
│  │  │  └─ wire  d/e  ts 25  ▇
│  │  ├─ share  p/o  ts 99  ▇▇▇▇  ← #client-ai
│  │  └─ compiler  d/c  rs 686  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ db  d/o  ts 40  ▇▇  ← react
│  │  ├─ executor  d/e  ts 33  ▇▇
│  │  │  ├─ dom  d/e  ts 371  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  ← react
│  │  │  │  └─ touch  p/e  ts 15  ▇
│  │  │  ├─ state  d/e  ts 66  ▇▇▇
│  │  │  │  └─ wire  d/e  ts 19  ▇
│  │  │  └─ share  p/e  ts 19  ▇
│  │  ├─ share  p/o  ts 165  ▇▇▇▇▇▇▇  ← #client-db yjs
│  │  └─ compiler  d/c  rs 1034  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ r2  d/o  ts 16  ▇
│  │  ├─ executor  d/e  ts 30  ▇▇
│  │  │  ├─ dom  d/e  ts 201  ▇▇▇▇▇▇▇▇▇  ← react
│  │  │  │  └─ rows  p/e  ts 128  ▇▇▇▇▇▇
│  │  │  ├─ route  d/e  ts 55  ▇▇▇
│  │  │  └─ gesture  p/e  ts 253  ▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ share  p/o  ts 73  ▇▇▇  ← #client-r2
│  │  └─ compiler  d/c  rs 430  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ ui  d/o  ts 7  ▇
│  │  ├─ excel  d/o  ts 18  ▇  ← #client-excel
│  │  │  ├─ executor  d/e  ts 2  ▇
│  │  │  │  └─ dom  d/e  ts 30  ▇▇
│  │  │  ├─ share  p/o  ts 7  ▇
│  │  │  └─ compiler  d/c  rs 84  ▇▇▇▇
│  │  ├─ form  d/o  ts 19  ▇  ← #client-form
│  │  │  ├─ executor  d/e  ts 12  ▇
│  │  │  │  └─ dom  d/e  ts 60  ▇▇▇
│  │  │  ├─ share  p/o  ts 7  ▇
│  │  │  └─ compiler  d/c  rs 49  ▇▇
│  │  ├─ slide  d/o  ts 19  ▇  ← #client-slide
│  │  │  ├─ executor  d/e  ts 11  ▇
│  │  │  │  ├─ dom  d/e  ts 230  ▇▇▇▇▇▇▇▇▇▇  ← react react-dom
│  │  │  │  │  ├─ float  d/e  ts 31  ▇▇
│  │  │  │  │  │  └─ place  p/e  ts 21  ▇
│  │  │  │  │  ├─ side  d/e  ts 32  ▇▇
│  │  │  │  │  │  └─ place  p/e  ts 22  ▇
│  │  │  │  │  └─ frame  p/e  ts 14  ▇
│  │  │  │  └─ gesture  p/e  ts 302  ▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  ├─ share  p/o  ts 217  ▇▇▇▇▇▇▇▇▇
│  │  │  └─ compiler  d/c  rs 563  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  └─ print  p/o  ts 51  ▇▇▇  ← react
│  └─ share  p/o  ts 383  rs 71  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  ← react
├─ core  d/o  ts 182  rs 98  ▇▇▇▇▇▇▇▇▇▇▇▇  ← yjs zod
│  ├─ executor  d/e  ts 93  ▇▇▇▇  ← #core  |  p/e  rs 102  ▇▇▇▇▇
│  │  └─ tree  d/e  ts 44  ▇▇
│  │     └─ wire  d/e  ts 68  ▇▇▇
│  ├─ share  p/o  ts 23  rs 23  ▇▇  ← yjs
│  └─ compiler  d/c  rs 261  ▇▇▇▇▇▇▇▇▇▇▇
├─ hono  d/o  ts 36  rs 54  ▇▇▇▇  ← hono
│  ├─ executor  d/e  ts 70  ▇▇▇  ← #hono hono  |  p/e  rs 24  ▇
│  │  ├─ auth  d/e  ts 55  ▇▇▇  ← @auth/core @hono/auth-js hono
│  │  └─ relay  d/e  ts 36  ▇▇  ← @hono/mcp @modelcontextprotocol/sdk hono partyserver
│  ├─ share  p/o  ts 44  rs 19  ▇▇▇
│  └─ compiler  d/c  rs 169  ▇▇▇▇▇▇▇
├─ server  d/o  ts 73  ▇▇▇  ← y-partyserver
│  ├─ ai  d/o  ts 37  rs 61  ▇▇▇▇
│  │  ├─ executor  d/e  ts 50  ▇▇  ← #server-ai  |  p/e  rs 379  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  ├─ claude  d/e  ts 15  ▇
│  │  │  └─ sandbox  d/e  ts 15  ▇
│  │  │     └─ wrap  p/e  ts 17  ▇
│  │  ├─ share  p/o  ts 15  rs 27  ▇▇
│  │  └─ compiler  d/c  rs 208  ▇▇▇▇▇▇▇▇▇
│  ├─ db  d/o  ts 27  rs 144  ▇▇▇▇▇▇▇
│  │  ├─ executor  d/e  ts 52  ▇▇▇  ← #server-db  |  p/e  rs 350  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  ├─ sqlite  d/e  ts 256  ▇▇▇▇▇▇▇▇▇▇▇  ← wa-sqlite
│  │  │  ├─ tree  d/e  ts 25  ▇  ← yjs  |  p/e  rs 459  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  └─ page  p/e  rs 518  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ share  p/o  ts 118  rs 37  ▇▇▇▇▇▇▇  ← yjs
│  │  ├─ compiler  d/c  rs 15  ▇
│  │  │  ├─ parse  d/c  rs 1591  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  ├─ plan  d/c  rs 314  ▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  └─ emit  p/c  rs 269  ▇▇▇▇▇▇▇▇▇▇▇
│  │  └─ test  d/o  rs 1828  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ r2  d/o  ts 26  rs 82  ▇▇▇▇▇
│  │  ├─ executor  d/e  ts 91  ▇▇▇▇  ← #server-r2  |  p/e  rs 140  ▇▇▇▇▇▇
│  │  │  ├─ text  p/e  ts 16  ▇  |  p/e  rs 101  ▇▇▇▇▇
│  │  │  └─ tree  p/e  rs 343  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ share  p/o  ts 135  rs 93  ▇▇▇▇▇▇▇▇▇▇  ← yjs
│  │  └─ compiler  d/c  rs 15  ▇
│  │     ├─ parse  d/c  rs 229  ▇▇▇▇▇▇▇▇▇▇
│  │     └─ plan  d/c  rs 356  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  └─ ui  d/o  ts 35  ▇▇
│     ├─ compiler  d/c  ts 23  rs 55  ▇▇▇▇  ← #server-ui
│     │  ├─ parse  d/c  rs 90  ▇▇▇▇
│     │  └─ plan  d/c  rs 859  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│     ├─ executor  d/e  ts 33  ▇▇  ← yjs
│     └─ share  p/o  ts 15  ▇  ← yjs
├─ test  d/o  ts 314  ▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ compiler  d/c  ts 37  ▇▇
│  │  ├─ parse  d/c  ts 66  ▇▇▇
│  │  │  ├─ space  d/c  ts 23  ▇
│  │  │  ├─ storm  d/c  ts 65  ▇▇▇
│  │  │  ├─ story  d/c  ts 70  ▇▇▇
│  │  │  └─ share  p/c  ts 132  ▇▇▇▇▇▇
│  │  ├─ plan  d/c  ts 10  ▇
│  │  │  ├─ act  d/c  ts 79  ▇▇▇▇
│  │  │  │  ├─ boot  d/c  ts 57  ▇▇▇
│  │  │  │  └─ save  d/c  ts 66  ▇▇▇
│  │  │  ├─ book  d/c  ts 83  ▇▇▇▇
│  │  │  │  ├─ boot  d/c  ts 52  ▇▇▇
│  │  │  │  └─ land  d/c  ts 58  ▇▇▇
│  │  │  ├─ rule  d/c  ts 116  ▇▇▇▇▇
│  │  │  └─ share  p/c  ts 45  ▇▇
│  │  └─ share  p/c  ts 46  ▇▇
│  ├─ executor  d/e  ts 98  ▇▇▇▇
│  │  ├─ judge  d/e  ts 37  ▇▇
│  │  │  └─ cost  p/e  ts 44  ▇▇
│  │  ├─ store  d/e  ts 84  ▇▇▇▇
│  │  │  └─ object  p/e  ts 118  ▇▇▇▇▇
│  │  ├─ world  d/e  ts 64  ▇▇▇
│  │  │  └─ pool  p/e  ts 66  ▇▇▇
│  │  └─ share  p/e  ts 65  ▇▇▇
│  ├─ node  p/o  ts 214  ▇▇▇▇▇▇▇▇▇  ← yjs
│  │  ├─ host  p/o  ts 176  ▇▇▇▇▇▇▇▇
│  │  └─ peer  p/o  ts 58  ▇▇▇
│  └─ share  p/o  ts 288  ▇▇▇▇▇▇▇▇▇▇▇▇
├─ chore  p/o  ts 784  rs 229  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
├─ share  p/o  ts 715  rs 785  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  ← yjs
├─ lite  p/o  rs 660  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
└─ wasm  p/o  rs 72  ▇▇▇
```

## 行数と分岐

| kind | role | ts の package | ts の行 | ts の分岐 (if と ?:) | rs の package | rs の行 | rs の分岐 (if と match) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| declarative | compiler | 14 | 805 | 35 | 18 | 7008 | 444 |
| declarative | executor | 37 | 2661 | 229 | 0 | 0 | 0 |
| declarative | other | 16 | 901 | 47 | 6 | 2267 | 136 |
| procedural | compiler | 3 | 223 | 22 | 1 | 269 | 21 |
| procedural | executor | 14 | 1100 | 182 | 9 | 2416 | 127 |
| procedural | other | 20 | 3587 | 344 | 10 | 2016 | 98 |

| area | ts の package | rs の package | declarative の行 | procedural の行 | compiler の行 | executor の行 |
| --- | --- | --- | --- | --- | --- | --- |
| client | 43 | 7 | 4492 | 1847 | 2846 | 2249 |
| core | 5 | 4 | 746 | 148 | 261 | 307 |
| hono | 5 | 4 | 420 | 87 | 169 | 185 |
| server | 20 | 25 | 6605 | 3032 | 4024 | 2860 |
| test | 29 | 0 | 1379 | 1252 | 1005 | 576 |
| chore | 1 | 1 | 0 | 1013 | 0 | 0 |
| share | 1 | 1 | 0 | 1500 | 0 | 0 |
| lite | 0 | 1 | 0 | 660 | 0 | 0 |
| wasm | 0 | 1 | 0 | 72 | 0 | 0 |

## import される本数の上位

| package | ts から | rs から |
| --- | --- | --- |
| @ai-ax/share | 33 | 12 |
| @ai-ax/client-share | 24 | 6 |
| @ai-ax/test-share | 21 | 0 |
| @ai-ax/server-db-share | 2 | 8 |
| @ai-ax/server-r2-share | 2 | 7 |
| @ai-ax/test-compiler-plan-share | 8 | 0 |
| @ai-ax/client-db-share | 7 | 0 |
| @ai-ax/core-share | 4 | 3 |
| @ai-ax/hono-share | 4 | 3 |
| @ai-ax/server-ai-share | 4 | 3 |

## 子への import が 3 本を超える package

```text
ts  @ai-ax/client-ui
```

## 130 行を超える file を持つ package

```text
ts  @ai-ax/client-ui-slide-executor-dom 230
ts  @ai-ax/core 140
ts  @ai-ax/test 140
ts  @ai-ax/test-compiler-parse-share 132
ts  @ai-ax/test-node-host 134
ts  @ai-ax/share 174
```

## 木の外へ向かう import

```text
ts  @ai-ax/core -> @ai-ax/client-ai
ts  @ai-ax/core -> @ai-ax/client-db
ts  @ai-ax/core -> @ai-ax/client-r2
ts  @ai-ax/core -> @ai-ax/client-share
ts  @ai-ax/core -> @ai-ax/client-ui
ts  @ai-ax/core -> @ai-ax/client
ts  @ai-ax/core -> @ai-ax/hono
ts  @ai-ax/core -> @ai-ax/server-ai
ts  @ai-ax/core -> @ai-ax/server-db
ts  @ai-ax/core -> @ai-ax/server-r2
ts  @ai-ax/core -> @ai-ax/server-ui
ts  @ai-ax/core -> @ai-ax/server
ts  @ai-ax/core -> @ai-ax/test
rs  @ai-ax/lite -> @ai-ax/server-db
```

## 循環

```text
なし
```
