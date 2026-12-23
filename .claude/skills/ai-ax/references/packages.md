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
│  │  ├─ share  p/o  ts 97  ▇▇▇▇  ← #client-ai
│  │  └─ compiler  d/c  rs 686  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ db  d/o  ts 40  ▇▇  ← react
│  │  ├─ executor  d/e  ts 33  ▇▇
│  │  │  ├─ dom  d/e  ts 371  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  ← react
│  │  │  │  └─ touch  p/e  ts 15  ▇
│  │  │  ├─ state  d/e  ts 66  ▇▇▇
│  │  │  │  └─ wire  d/e  ts 19  ▇
│  │  │  └─ share  p/e  ts 19  ▇
│  │  ├─ share  p/o  ts 163  ▇▇▇▇▇▇▇  ← #client-db yjs
│  │  └─ compiler  d/c  rs 1037  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ r2  d/o  ts 16  ▇
│  │  ├─ executor  d/e  ts 30  ▇▇
│  │  │  ├─ dom  d/e  ts 201  ▇▇▇▇▇▇▇▇▇  ← react
│  │  │  │  └─ rows  p/e  ts 127  ▇▇▇▇▇▇
│  │  │  ├─ route  d/e  ts 55  ▇▇▇
│  │  │  └─ gesture  p/e  ts 253  ▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ share  p/o  ts 71  ▇▇▇  ← #client-r2
│  │  └─ compiler  d/c  rs 430  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ ui  d/o  ts 7  ▇
│  │  ├─ excel  d/o  ts 16  ▇  ← #client-excel
│  │  │  ├─ executor  d/e  ts 2  ▇
│  │  │  │  └─ dom  d/e  ts 30  ▇▇
│  │  │  ├─ share  p/o  ts 7  ▇
│  │  │  └─ compiler  d/c  rs 84  ▇▇▇▇
│  │  ├─ form  d/o  ts 17  ▇  ← #client-form
│  │  │  ├─ executor  d/e  ts 12  ▇
│  │  │  │  └─ dom  d/e  ts 60  ▇▇▇
│  │  │  ├─ share  p/o  ts 7  ▇
│  │  │  └─ compiler  d/c  rs 49  ▇▇
│  │  ├─ slide  d/o  ts 17  ▇  ← #client-slide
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
│  └─ share  p/o  ts 383  rs 73  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  ← react
├─ core  d/o  ts 196  rs 104  ▇▇▇▇▇▇▇▇▇▇▇▇  ← yjs zod
│  ├─ executor  d/e  ts 92  ▇▇▇▇  ← #core  |  p/e  rs 102  ▇▇▇▇▇
│  │  └─ tree  d/e  ts 44  ▇▇
│  │     └─ wire  d/e  ts 90  ▇▇▇▇
│  ├─ share  p/o  ts 24  rs 25  ▇▇  ← yjs
│  └─ compiler  d/c  rs 261  ▇▇▇▇▇▇▇▇▇▇▇
├─ hono  d/o  ts 37  rs 54  ▇▇▇▇  ← hono
│  ├─ executor  d/e  ts 71  ▇▇▇  ← #hono hono  |  p/e  rs 24  ▇
│  │  ├─ auth  d/e  ts 55  ▇▇▇  ← @auth/core @hono/auth-js hono
│  │  └─ relay  d/e  ts 36  ▇▇  ← @hono/mcp @modelcontextprotocol/sdk hono partyserver
│  ├─ share  p/o  ts 46  rs 19  ▇▇▇
│  └─ compiler  d/c  rs 169  ▇▇▇▇▇▇▇
├─ server  d/o  ts 80  ▇▇▇▇  ← y-partyserver
│  ├─ ai  d/o  ts 37  rs 70  ▇▇▇▇▇
│  │  ├─ executor  d/e  ts 50  ▇▇  ← #server-ai  |  p/e  rs 379  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  ├─ claude  d/e  ts 15  ▇
│  │  │  └─ sandbox  d/e  ts 15  ▇
│  │  │     └─ wrap  p/e  ts 17  ▇
│  │  ├─ share  p/o  ts 15  rs 29  ▇▇
│  │  └─ compiler  d/c  rs 208  ▇▇▇▇▇▇▇▇▇
│  ├─ db  d/o  ts 27  rs 185  ▇▇▇▇▇▇▇▇▇
│  │  ├─ executor  d/e  ts 52  ▇▇▇  ← #server-db  |  p/e  rs 350  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  ├─ sqlite  d/e  ts 256  ▇▇▇▇▇▇▇▇▇▇▇  ← wa-sqlite
│  │  │  ├─ tree  d/e  ts 25  ▇  ← yjs  |  p/e  rs 459  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  └─ page  p/e  rs 673  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ share  p/o  ts 118  rs 37  ▇▇▇▇▇▇▇  ← yjs
│  │  ├─ compiler  d/c  rs 15  ▇
│  │  │  ├─ parse  d/c  rs 1591  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  ├─ plan  d/c  rs 314  ▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  └─ emit  p/c  rs 269  ▇▇▇▇▇▇▇▇▇▇▇
│  │  └─ test  d/o  rs 1828  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ r2  d/o  ts 26  rs 92  ▇▇▇▇▇
│  │  ├─ executor  d/e  ts 91  ▇▇▇▇  ← #server-r2  |  p/e  rs 140  ▇▇▇▇▇▇
│  │  │  ├─ text  p/e  ts 16  ▇  |  p/e  rs 101  ▇▇▇▇▇
│  │  │  └─ tree  p/e  rs 343  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ share  p/o  ts 135  rs 95  ▇▇▇▇▇▇▇▇▇▇  ← yjs
│  │  └─ compiler  d/c  rs 15  ▇
│  │     ├─ parse  d/c  rs 229  ▇▇▇▇▇▇▇▇▇▇
│  │     └─ plan  d/c  rs 356  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  └─ ui  d/o  ts 35  ▇▇
│     ├─ compiler  d/c  ts 23  rs 59  ▇▇▇▇  ← #server-ui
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
│  └─ share  p/o  ts 293  ▇▇▇▇▇▇▇▇▇▇▇▇
├─ chore  p/o  ts 784  rs 272  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
├─ share  p/o  ts 82  rs 11  ▇▇▇▇  ← yjs
│  ├─ engine  p/o  ts 72  rs 183  ▇▇▇▇▇▇▇▇▇▇▇
│  │  ├─ code  p/o  ts 45  rs 282  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  └─ record  p/o  ts 176  rs 295  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
│  │  └─ lock  p/o  rs 61  ▇▇▇
│  └─ view  p/o  ts 47  rs 43  ▇▇▇▇
│     └─ drag  p/o  ts 122  ▇▇▇▇▇
└─ lite  p/o  rs 738  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇
```

## 行数と分岐

| kind | role | ts の package | ts の行 | ts の分岐 (if と ?:) | rs の package | rs の行 | rs の分岐 (if と match) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| declarative | compiler | 14 | 805 | 35 | 18 | 7015 | 446 |
| declarative | executor | 37 | 2683 | 233 | 0 | 0 | 0 |
| declarative | other | 16 | 917 | 51 | 6 | 2333 | 152 |
| procedural | compiler | 3 | 223 | 22 | 1 | 269 | 21 |
| procedural | executor | 14 | 1099 | 182 | 9 | 2571 | 136 |
| procedural | other | 25 | 3418 | 319 | 14 | 2163 | 103 |

| area | ts の package | rs の package | declarative の行 | procedural の行 | compiler の行 | executor の行 |
| --- | --- | --- | --- | --- | --- | --- |
| client | 43 | 7 | 4489 | 1842 | 2849 | 2248 |
| core | 5 | 4 | 787 | 151 | 261 | 328 |
| hono | 5 | 4 | 422 | 89 | 169 | 186 |
| server | 20 | 25 | 6676 | 3191 | 4028 | 3015 |
| test | 29 | 0 | 1379 | 1257 | 1005 | 576 |
| chore | 1 | 1 | 0 | 1056 | 0 | 0 |
| share | 6 | 6 | 0 | 1419 | 0 | 0 |
| lite | 0 | 1 | 0 | 738 | 0 | 0 |

## import される本数の上位

| package | ts から | rs から |
| --- | --- | --- |
| @ai-ax/share | 32 | 11 |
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
ts  @ai-ax/core 141
ts  @ai-ax/test 140
ts  @ai-ax/test-compiler-parse-share 132
ts  @ai-ax/test-node-host 134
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
rs  @ai-ax/lite -> @ai-ax/server-db-test
```

## 循環

```text
なし
```
