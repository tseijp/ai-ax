# package の木

コードから生成した file。直接は編集しない。

## 木

`名前  kind/role  行数  ← 外部の package`。kind は d = declarative、p = procedural。role は c = compiler、e = executor、o = その他。▇ 1 つが 25 行。

```text
├─ client  d/o  34 ▇▇  ← y-partyserver
│  ├─ ai  d/o  35 ▇▇
│  │  ├─ compiler  d/c  10 ▇
│  │  │  ├─ parse  d/c  41 ▇▇
│  │  │  │  └─ items  p/c  31 ▇▇
│  │  │  └─ plan  d/c  56 ▇▇▇
│  │  │     ├─ deck  d/c  37 ▇▇
│  │  │     │  ├─ habit  p/c  14 ▇
│  │  │     │  └─ history  p/c  32 ▇▇
│  │  │     ├─ turn  d/c  32 ▇▇
│  │  │     │  ├─ speech  p/c  17 ▇
│  │  │     │  └─ talk  p/c  35 ▇▇
│  │  │     └─ share  p/c  18 ▇
│  │  ├─ executor  d/e  27 ▇▇
│  │  │  ├─ dom  d/e  170 ▇▇▇▇▇▇▇  ← react
│  │  │  ├─ voice  d/e  76 ▇▇▇▇
│  │  │  └─ wire  d/e  25 ▇
│  │  └─ share  p/o  92 ▇▇▇▇
│  ├─ db  d/o  42 ▇▇  ← react
│  │  ├─ compiler  d/c  9 ▇
│  │  │  ├─ parse  d/c  41 ▇▇
│  │  │  │  └─ csv  p/c  23 ▇
│  │  │  ├─ plan  d/c  14 ▇
│  │  │  │  ├─ view  d/c  76 ▇▇▇▇
│  │  │  │  ├─ write  d/c  84 ▇▇▇▇
│  │  │  │  │  └─ name  p/c  22 ▇
│  │  │  │  └─ share  p/c  85 ▇▇▇▇
│  │  │  └─ share  p/c  27 ▇▇
│  │  ├─ executor  d/e  34 ▇▇
│  │  │  ├─ dom  d/e  336 ▇▇▇▇▇▇▇▇▇▇▇▇▇▇  ← react
│  │  │  ├─ state  d/e  65 ▇▇▇
│  │  │  │  └─ wire  d/e  19 ▇
│  │  │  └─ share  p/e  23 ▇
│  │  └─ share  p/o  234 ▇▇▇▇▇▇▇▇▇▇  ← yjs
│  ├─ r2  d/o  27 ▇▇
│  │  ├─ compiler  d/c  9 ▇
│  │  │  ├─ parse  d/c  21 ▇
│  │  │  │  └─ keys  p/c  8 ▇
│  │  │  └─ plan  d/c  38 ▇▇
│  │  │     ├─ file  d/c  32 ▇▇
│  │  │     ├─ nav  d/c  44 ▇▇
│  │  │     └─ share  p/c  26 ▇▇
│  │  ├─ executor  d/e  32 ▇▇
│  │  │  ├─ dom  d/e  158 ▇▇▇▇▇▇▇  ← react
│  │  │  │  └─ rows  p/e  100 ▇▇▇▇
│  │  │  ├─ route  d/e  55 ▇▇▇
│  │  │  └─ gesture  p/e  253 ▇▇▇▇▇▇▇▇▇▇▇  ← )
        return from === null || from.split(
│  │  └─ share  p/o  78 ▇▇▇▇
│  ├─ ui  d/o  7 ▇
│  │  ├─ excel  d/o  19 ▇
│  │  │  ├─ compiler  d/c  9 ▇
│  │  │  │  ├─ parse  d/c  9 ▇
│  │  │  │  └─ plan  d/c  22 ▇
│  │  │  │     └─ query  p/c  13 ▇
│  │  │  ├─ executor  d/e  6 ▇
│  │  │  │  └─ dom  d/e  30 ▇▇
│  │  │  └─ share  p/o  7 ▇
│  │  ├─ form  d/o  19 ▇
│  │  │  ├─ compiler  d/c  9 ▇
│  │  │  │  ├─ parse  d/c  9 ▇
│  │  │  │  └─ plan  d/c  22 ▇
│  │  │  │     └─ row  p/c  4 ▇
│  │  │  ├─ executor  d/e  16 ▇
│  │  │  │  └─ dom  d/e  60 ▇▇▇
│  │  │  └─ share  p/o  7 ▇
│  │  ├─ slide  d/o  19 ▇
│  │  │  ├─ compiler  d/c  9 ▇
│  │  │  │  ├─ parse  d/c  14 ▇
│  │  │  │  └─ plan  d/c  65 ▇▇▇
│  │  │  │     ├─ size  p/c  40 ▇▇
│  │  │  │     └─ spot  p/c  192 ▇▇▇▇▇▇▇▇
│  │  │  ├─ executor  d/e  18 ▇
│  │  │  │  ├─ dom  d/e  162 ▇▇▇▇▇▇▇  ← react
│  │  │  │  └─ gesture  p/e  300 ▇▇▇▇▇▇▇▇▇▇▇▇
│  │  │  └─ share  p/o  127 ▇▇▇▇▇▇
│  │  └─ print  p/o  51 ▇▇▇  ← react
│  └─ share  p/o  245 ▇▇▇▇▇▇▇▇▇▇  ← react
├─ core  d/o  175 ▇▇▇▇▇▇▇  ← yjs zod
│  ├─ compiler  d/c  9 ▇
│  │  ├─ parse  d/c  27 ▇▇
│  │  │  └─ check  p/c  14 ▇
│  │  ├─ plan  d/c  11 ▇
│  │  │  ├─ lock  p/c  24 ▇
│  │  │  └─ side  p/c  9 ▇
│  │  └─ share  p/c  2 ▇
│  ├─ executor  d/e  76 ▇▇▇▇
│  │  ├─ tree  d/e  39 ▇▇
│  │  │  └─ wire  d/e  51 ▇▇▇
│  │  ├─ lock  p/e  24 ▇
│  │  └─ share  p/e  19 ▇
│  └─ share  p/o  33 ▇▇
├─ hono  d/o  30 ▇▇  ← hono
│  ├─ compiler  d/c  14 ▇
│  │  ├─ parse  d/c  18 ▇
│  │  │  └─ path  p/c  6 ▇
│  │  ├─ plan  d/c  15 ▇
│  │  └─ share  p/c  6 ▇
│  ├─ executor  d/e  64 ▇▇▇  ← hono
│  │  ├─ auth  d/e  61 ▇▇▇  ← @auth/core @hono/auth-js hono
│  │  ├─ relay  d/e  41 ▇▇  ← @hono/mcp @modelcontextprotocol/sdk hono partyserver
│  │  └─ share  p/e  4 ▇
│  └─ share  p/o  52 ▇▇▇
├─ server  d/o  73 ▇▇▇  ← y-partyserver
│  ├─ ai  d/o  33 ▇▇
│  │  ├─ compiler  d/c  14 ▇
│  │  │  ├─ parse  d/c  40 ▇▇
│  │  │  │  └─ check  p/c  12 ▇
│  │  │  └─ plan  d/c  29 ▇▇
│  │  │     └─ body  p/c  15 ▇
│  │  ├─ executor  d/e  44 ▇▇
│  │  │  ├─ claude  d/e  38 ▇▇
│  │  │  │  └─ sse  p/e  56 ▇▇▇
│  │  │  └─ sandbox  d/e  15 ▇
│  │  │     └─ wrap  p/e  23 ▇
│  │  └─ share  p/o  33 ▇▇
│  ├─ db  d/o  39 ▇▇
│  │  ├─ compiler  d/c  14 ▇
│  │  │  ├─ parse  d/c  57 ▇▇▇
│  │  │  │  └─ check  p/c  48 ▇▇
│  │  │  ├─ plan  d/c  9 ▇
│  │  │  │  ├─ sync  d/c  109 ▇▇▇▇▇  ← _mark _meta _style drizzle-orm sqlite_master
│  │  │  │  ├─ write  d/c  114 ▇▇▇▇▇  ← _meta drizzle-orm
│  │  │  │  │  └─ table  d/c  93 ▇▇▇▇  ← _style drizzle-orm
│  │  │  │  └─ share  p/c  72 ▇▇▇  ← drizzle-orm
│  │  │  └─ share  p/c  13 ▇
│  │  ├─ executor  d/e  98 ▇▇▇▇
│  │  │  ├─ sqlite  d/e  53 ▇▇▇  ← wa-sqlite
│  │  │  │  ├─ page  d/e  111 ▇▇▇▇▇  ← wa-sqlite
│  │  │  │  │  ├─ store  d/e  114 ▇▇▇▇▇
│  │  │  │  │  │  └─ codec  p/e  78 ▇▇▇▇
│  │  │  │  │  └─ frame  p/e  15 ▇
│  │  │  │  └─ guard  p/e  18 ▇  ← wa-sqlite
│  │  │  ├─ tree  d/e  65 ▇▇▇  ← yjs
│  │  │  └─ share  p/e  22 ▇
│  │  └─ share  p/o  143 ▇▇▇▇▇▇  ← yjs
│  ├─ r2  d/o  37 ▇▇
│  │  ├─ compiler  d/c  14 ▇
│  │  │  ├─ parse  d/c  50 ▇▇
│  │  │  │  └─ check  p/c  59 ▇▇▇
│  │  │  └─ plan  d/c  9 ▇
│  │  │     ├─ file  d/c  103 ▇▇▇▇▇
│  │  │     ├─ text  d/c  67 ▇▇▇
│  │  │     └─ share  p/c  14 ▇
│  │  ├─ executor  d/e  90 ▇▇▇▇
│  │  │  ├─ tree  d/e  69 ▇▇▇  ← yjs
│  │  │  │  ├─ entry  p/e  48 ▇▇
│  │  │  │  └─ name  p/e  25 ▇
│  │  │  └─ text  p/e  40 ▇▇
│  │  └─ share  p/o  175 ▇▇▇▇▇▇▇  ← yjs
│  └─ ui  d/o  24 ▇
│     ├─ compiler  d/c  10 ▇
│     │  ├─ parse  d/c  57 ▇▇▇
│     │  └─ plan  d/c  18 ▇
│     │     ├─ item  d/c  70 ▇▇▇
│     │     │  └─ move  d/c  133 ▇▇▇▇▇▇
│     │     ├─ page  d/c  65 ▇▇▇
│     │     ├─ section  d/c  56 ▇▇▇
│     │     └─ share  p/c  87 ▇▇▇▇
│     ├─ executor  d/e  36 ▇▇  ← yjs
│     └─ share  p/o  25 ▇  ← yjs
├─ test  d/o  314 ▇▇▇▇▇▇▇▇▇▇▇▇▇
│  ├─ compiler  d/c  37 ▇▇
│  │  ├─ parse  d/c  66 ▇▇▇
│  │  │  ├─ space  d/c  23 ▇
│  │  │  ├─ storm  d/c  65 ▇▇▇
│  │  │  ├─ story  d/c  70 ▇▇▇
│  │  │  └─ share  p/c  132 ▇▇▇▇▇▇  ← ${from( any dict own
│  │  ├─ plan  d/c  10 ▇
│  │  │  ├─ act  d/c  79 ▇▇▇▇
│  │  │  │  ├─ boot  d/c  57 ▇▇▇
│  │  │  │  └─ save  d/c  66 ▇▇▇
│  │  │  ├─ book  d/c  83 ▇▇▇▇
│  │  │  │  ├─ boot  d/c  52 ▇▇▇
│  │  │  │  └─ land  d/c  58 ▇▇▇
│  │  │  ├─ rule  d/c  116 ▇▇▇▇▇
│  │  │  └─ share  p/c  44 ▇▇
│  │  └─ share  p/c  46 ▇▇
│  ├─ executor  d/e  98 ▇▇▇▇
│  │  ├─ judge  d/e  37 ▇▇
│  │  │  └─ cost  p/e  44 ▇▇
│  │  ├─ store  d/e  84 ▇▇▇▇
│  │  │  └─ object  p/e  118 ▇▇▇▇▇
│  │  ├─ world  d/e  64 ▇▇▇
│  │  │  └─ pool  p/e  66 ▇▇▇
│  │  └─ share  p/e  65 ▇▇▇
│  ├─ node  p/o  214 ▇▇▇▇▇▇▇▇▇  ← ${String(name).replace( sqlite_master yjs
│  │  ├─ host  p/o  176 ▇▇▇▇▇▇▇▇
│  │  └─ peer  p/o  58 ▇▇▇
│  └─ share  p/o  207 ▇▇▇▇▇▇▇▇▇
├─ chore  p/o  651 ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  ← ${dep} ${scope} ,
                fence(strays(found)),
                 , broken], [ [^
└─ share  p/o  748 ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  ← yjs
```

## 行数と分岐

| kind | role | package | 行 | 分岐 (if と ?:) |
| --- | --- | --- | --- | --- |
| declarative | compiler | 64 | 2719 | 306 |
| declarative | executor | 38 | 2637 | 272 |
| declarative | other | 16 | 927 | 45 |
| procedural | compiler | 33 | 1190 | 180 |
| procedural | executor | 20 | 1341 | 219 |
| procedural | other | 20 | 3356 | 320 |

| area | package | declarative の行 | procedural の行 | compiler の行 | executor の行 |
| --- | --- | --- | --- | --- | --- |
| client | 77 | 2203 | 2104 | 1299 | 1965 |
| core | 14 | 388 | 125 | 96 | 209 |
| hono | 11 | 243 | 68 | 59 | 170 |
| server | 58 | 2070 | 1021 | 1451 | 1058 |
| test | 29 | 1379 | 1170 | 1004 | 576 |
| chore | 1 | 0 | 651 | 0 | 0 |
| share | 1 | 0 | 748 | 0 | 0 |

## import される本数の上位

| package | 本数 |
| --- | --- |
| @ai-ax/share | 96 |
| @ai-ax/client-share | 32 |
| @ai-ax/test-share | 20 |
| @ai-ax/client-ai-share | 15 |
| @ai-ax/server-db-share | 15 |
| @ai-ax/client-db-share | 13 |
| @ai-ax/client-r2-share | 12 |
| @ai-ax/server-r2-share | 10 |
| @ai-ax/server-ui-share | 10 |
| @ai-ax/client-ui-slide-share | 8 |

## 子への import が 3 本を超える package

```text
@ai-ax/client-ui
```

## 130 行を超える file を持つ package

```text
@ai-ax/client-db-executor-dom 134
@ai-ax/client-ui-slide-executor-dom 162
@ai-ax/core 133
@ai-ax/server-ui-compiler-plan-item-move 133
@ai-ax/test 140
@ai-ax/test-compiler-parse-share 132
@ai-ax/test-node-host 134
@ai-ax/share 174
```

## 木の外へ向かう import

```text
@ai-ax/core -> @ai-ax/client-ai
@ai-ax/core -> @ai-ax/client-db
@ai-ax/core -> @ai-ax/client-r2
@ai-ax/core -> @ai-ax/client-share
@ai-ax/core -> @ai-ax/client-ui
@ai-ax/core -> @ai-ax/client
@ai-ax/core -> @ai-ax/hono
@ai-ax/core -> @ai-ax/server-ai
@ai-ax/core -> @ai-ax/server-db
@ai-ax/core -> @ai-ax/server-r2
@ai-ax/core -> @ai-ax/server-ui
@ai-ax/core -> @ai-ax/server
@ai-ax/core -> @ai-ax/test
```

## 循環

```text
なし
```
