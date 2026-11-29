# DST の世界、状態空間、不変条件

コードから生成した file。直接は編集しない。

## node の種類

| kind | vm | store | 宛先 | 数 | store 以外の状態 | 起動時 | 保存時 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| do | db | main | - | 1〜1 | なし | {form: "open", input: {}} | {form: "save", input: {}} |

## 時間 (秒) と費用 (GET 換算) の重み

| idle | max | evict | lag | get | head | put | list | delete | unit | second |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2.813 | 28.13 | 12.813 | 0 | 1 | 1 | 12.5 | 12.5 | 0 | 8388608 | 4.444 |

## 既知として宣言した不一致

| 不変条件 | 観測 |
| --- | --- |
| boot stays within the declared limit of GET | a database whose schema pages lie outside the first chunk reads one more chunk on boot |

## 入力の形

型は word = 文字列、count = 数、flag = 真偽、words = 文字列の列、table = 行の列、none = null、one:[…] = 列挙、skip = 作れない、先頭の ? = 省略可。状態が done の入力だけを seed が使う。

| kind/vm | 入力 | field: 型 | 状態 |
| --- | --- | --- | --- |
| do/db | open | - | done |
| do/db | save | light: flag | done |
| do/db | window | isFirst: word、page: word、first: count、cols: words、isSorted: word、id: word、top: count、isAll: word、value: word、find: word、size: count、col: word、by: word、scan: words、desc: flag、num: flag、skip: count | done |
| do/db | verify | - | done |
| do/db | sql | text: word | done |
| do/db | exec | text: word | done |
| do/db | query | text: word、params: words、names: none | done |
| do/db | apply | steps: skip | dead |
| do/db | leave | id: word | done |
| do/db | undo | id: word | done |
| do/db | redo | id: word | done |
| do/db | page.add | page: word | done |
| do/db | page.del | page: word | done |
| do/db | page.name | page: word、name: word | done |
| do/db | page.copy | page: word、name: word | done |
| do/db | col.add | page: word、col: word、before: word | done |
| do/db | col.del | page: word、col: word | done |
| do/db | col.name | col: word、name: word、page: word | done |
| do/db | col.clear | page: word、col: word | done |
| do/db | row.add | at: count、page: word、id: word | done |
| do/db | row.del | page: word、row: count、id: word | done |
| do/db | row.clear | page: word、row: count | done |
| do/db | cell | row: count、page: word、col: word、text: word、marks: none、id: word | done |
| do/db | style | row: count、page: word、col: word、name: word、value: word、id: word | done |
| do/db | meta | value: word、key: word | done |
| do/db | import | page: word、names: words、rows: table | done |
| do/db | echo.cell | text: word、row: count、page: word、col: word、marks: none | done |
| do/db | echo.style | value: word、page: word、row: count、col: word、name: word | done |
| do/db | echo.row | row: skip、page: word、isAlive: word、values: word、names: word | dead |

## 不変条件

| axis | step | 不変条件 | 成立の条件 |
| --- | --- | --- | --- |
| compile | send | the same input compiles to the same bytes | @ha = @hb |
| replay | audit | the content equals an instance that was given the same inputs without faults | @sum = @pend |
| replay | audit | the store holds the same bytes as the store of the twin | @d1 = @d2 |
| replay | boot | what boots equals an instance that was given the same inputs without the store | @sum = @pure |
| replay | recv | the same input returns what the fault-free twin returns | @ha = @hb |
| replay | recv | the store holds the same bytes as the store of the twin | @d1 = @d2 |
| durable | landing | what boots from a copy of the store after a save equals the content at that save | @sum = memo[$node.pend] |
| atomic | boot | what boots from the store alone equals the store of the fault-free world or a save in flight | @tmp = true |
| atomic | boot | what boots equals a confirmed save or a save in flight | @tmp = true |
| atomic | recv | after an input refused by a fault the content is the state before or the state after | @now = @pend |
| writer | landing | a PUT by a node that has not read the write of another node does not enter the store | memo[$node.seen] = @ver |
| intact | audit | the node passes its own check | @fit.error = "" |
| intact | landing | a copy of the store boots | @probe.error = "" |
| intact | landing | a copy of the store passes its own check | @fit.error = "" |
| robust | landing | no internal exception reaches the caller | @bad = false |
| robust | recv | no internal exception reaches the caller | @bad = false |
| available | boot | boot resolves when no fault was injected | @out.error = "" |
| available | landing | a save resolves | @out.error != "pending" |
| available | landing | a save resolves when no fault was injected and the node has read the latest | @out.error = "" |
| available | recv | a call resolves | @out.error != "pending" |
| count | boot | boot does not write to the store | @io.wrote = 0 |
| count | boot | boot does not read the same range twice | @io.repeat = 0 |
| count | boot | boot stays within the declared limit of GET | @io.get <= $bootMax |
| count | landing | a save does not read the same range twice | @io.repeat = 0 |
| count | landing | one save stays within the declared limit of PUT | @io.put <= $saveMax |
| count | landing | a save without a change does not PUT | @io.put = 0 |
| count | landing | a save whose content equals the last save does not PUT | @io.put = 0 |
| count | recv | an input other than a save stays within the declared limit of PUT | @io.wrote <= $feedMax |

## 状態空間

| 次元 | 値 | 数 |
| --- | --- | --- |
| use | calm、crowd、long、bulk | 4 |
| event | none、crash、fault、rival、restart | 5 |
| bulk | 0 (1 入力 4 行まで、store を 0 B まで埋めてから始める)、1 (1 入力 400 行まで、store を 1048576 B まで埋めてから始める)、2 (1 入力 3000 行まで、store を 6291456 B まで埋めてから始める) | 3 |
| text | ascii、japanese、lengthy、symbol | 4 |

組み合わせは 4 × 5 × 3 × 4 = 240 通り。

| seed | use | event | bulk | text | node |
| --- | --- | --- | --- | --- | --- |
| 0 | calm | none | 0 | japanese | node×1 |
| 1 | crowd | none | 0 | symbol | node×1 |
| 2 | long | none | 0 | lengthy | node×1 |
| 3 | bulk | none | 0 | ascii | node×1 |
| 4 | calm | crash | 0 | symbol | node×1 |
| 5 | crowd | crash | 0 | lengthy | node×1 |
| 6 | long | crash | 0 | ascii | node×1 |
| 7 | bulk | crash | 0 | japanese | node×1 |
| 8 | calm | fault | 0 | lengthy | node×1 |
| 9 | crowd | fault | 0 | lengthy | node×1 |
| 10 | long | fault | 0 | japanese | node×1 |
| 11 | bulk | fault | 0 | ascii | node×1 |
| 12 | calm | rival | 0 | ascii | node×1 |
| 13 | crowd | rival | 0 | japanese | node×1 |
| 14 | long | rival | 0 | ascii | node×1 |
| 15 | bulk | rival | 0 | symbol | node×1 |
| 16 | calm | restart | 0 | japanese | node×1 |
| 17 | crowd | restart | 0 | japanese | node×1 |
| 18 | long | restart | 0 | ascii | node×1 |
| 19 | bulk | restart | 0 | ascii | node×1 |
| 20 | calm | none | 1 | japanese | node×1 |
| 21 | crowd | none | 1 | lengthy | node×1 |
| 22 | long | none | 1 | japanese | node×1 |
| 23 | bulk | none | 1 | symbol | node×1 |
| 24 | calm | crash | 1 | lengthy | node×1 |
| 25 | crowd | crash | 1 | lengthy | node×1 |
| 26 | long | crash | 1 | lengthy | node×1 |
| 27 | bulk | crash | 1 | japanese | node×1 |
| 28 | calm | fault | 1 | symbol | node×1 |
| 29 | crowd | fault | 1 | japanese | node×1 |
| 30 | long | fault | 1 | ascii | node×1 |
| 31 | bulk | fault | 1 | japanese | node×1 |
| 32 | calm | rival | 1 | lengthy | node×1 |
| 33 | crowd | rival | 1 | lengthy | node×1 |
| 34 | long | rival | 1 | symbol | node×1 |
| 35 | bulk | rival | 1 | symbol | node×1 |
| 36 | calm | restart | 1 | ascii | node×1 |
| 37 | crowd | restart | 1 | ascii | node×1 |
| 38 | long | restart | 1 | ascii | node×1 |
| 39 | bulk | restart | 1 | ascii | node×1 |
| 40 | calm | none | 2 | japanese | node×1 |
| 41 | crowd | none | 2 | lengthy | node×1 |
| 42 | long | none | 2 | symbol | node×1 |
| 43 | bulk | none | 2 | lengthy | node×1 |
| 44 | calm | crash | 2 | ascii | node×1 |
| 45 | crowd | crash | 2 | japanese | node×1 |
| 46 | long | crash | 2 | lengthy | node×1 |
| 47 | bulk | crash | 2 | symbol | node×1 |
| 48 | calm | fault | 2 | ascii | node×1 |
| 49 | crowd | fault | 2 | lengthy | node×1 |
| 50 | long | fault | 2 | lengthy | node×1 |
| 51 | bulk | fault | 2 | lengthy | node×1 |
| 52 | calm | rival | 2 | ascii | node×1 |
| 53 | crowd | rival | 2 | ascii | node×1 |
| 54 | long | rival | 2 | lengthy | node×1 |
| 55 | bulk | rival | 2 | japanese | node×1 |
| 56 | calm | restart | 2 | japanese | node×1 |
| 57 | crowd | restart | 2 | japanese | node×1 |
| 58 | long | restart | 2 | japanese | node×1 |
| 59 | bulk | restart | 2 | symbol | node×1 |

## use ごとの 1 turn

### calm

```text
["send", "node1", {form: "put", input: {key: "項目163"}}]
["recv", "node1"]
["send", "node1", {form: "put", input: {key: "項目173"}}]
["recv", "node1"]
["send", "node1", {form: "put", input: {key: ""}}]
["recv", "node1"]
["flushing", "node1"]
["landing", "node1"]
```

### crowd

```text
["send", "node1", {form: "put", input: {key: "q\"c 163%"}}, "loose"]
["recv", "node1"]
["settle", "node1"]
```

### long

```text
["send", "node1", {form: "put", input: {key: "long 163 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}}]
["recv", "node1"]
["tick", 94]
```

### bulk

```text
["send", "node1", {form: "put", input: {key: "w163"}}]
["recv", "node1"]
["flushing", "node1"]
["landing", "node1"]
```

## event が起きる turn

### none

```text
["send", "node1", {form: "put", input: {key: "項目163"}}]
["recv", "node1"]
["send", "node1", {form: "put", input: {key: "項目173"}}]
["recv", "node1"]
["send", "node1", {form: "put", input: {key: ""}}]
["recv", "node1"]
["flushing", "node1"]
["landing", "node1"]
```

### crash

```text
["send", "node1", {form: "put", input: {key: "q\"c 1043%"}}]
["recv", "node1"]
["hold", "store", "put", ""]
["flushing", "node1"]
["kill", "node1"]
["release", "arrive"]
["boot", "node1", "node"]
["send", "node1", {form: "put", input: {key: "q\"c 963%"}}]
["recv", "node1"]
["send", "node1", {form: "put", input: {key: "q\"c 973%"}}]
["recv", "node1"]
["send", "node1", {form: "put", input: {key: "q\"c 983%"}}]
["recv", "node1"]
```

### fault

```text
["fail", "store", "get", 1, ""]
["send", "node1", {form: "put", input: {key: ""}}]
["recv", "node1"]
["flushing", "node1"]
["landing", "node1"]
["send", "node1", {form: "put", input: {key: "long 573 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}}]
["recv", "node1"]
["flushing", "node1"]
["landing", "node1"]
["kill", "node1"]
["boot", "node1", "node"]
["send", "node1", {form: "put", input: {key: "long 483 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}}]
["recv", "node1"]
["send", "node1", {form: "put", input: {key: "long 493 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}}]
["recv", "node1"]
["send", "node1", {form: "put", input: {key: "long 503 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}}]
["recv", "node1"]
```

### rival

```text
["boot", "node9", "node"]
["send", "node9", {form: "put", input: {key: "dl8gh3f4b14wa1qakfi4jzu7o3r6d1l9fj2gx0giszjzqc3h6a2pnho8r8kkl0xyvm6q8e2p20h8pkoy567t9ea404ipc7bye1fv061hvrhie2tzynzcrsf5uolt40ri6ht2a4uqkkiq7ti4dnwv6gh2hghxux8qlk87daqu9kdbd98f36i188ludalyl2ew8lqcvy04ma7qgrhaajv2f8cbofk10cmqey9wof9hkz2ve6p7v4lrm4fd4afijs8cxvpbbp7pjjfg2gq13il0hk1sg23n2cm5tn81esunzo3ptsxdeaj18yfl4uxbtoxs6hnkb7vuayf39qx2ansx5e1g5ngjfzxig4paw5zc4st4fnj9sdc4817wo12rpwxcvfk1es07lfng0a93"}}]
["recv", "node9"]
["send", "node1", {form: "put", input: {key: "w583"}}]
["recv", "node1"]
["hold", "store", "put", ""]
["flushing", "node1"]
["flushing", "node9"]
["landing", "node9"]
["release", "arrive"]
["landing", "node1"]
["kill", "node9"]
["kill", "node1"]
["boot", "node1", "node"]
["send", "node1", {form: "put", input: {key: "w483"}}]
["recv", "node1"]
["send", "node1", {form: "put", input: {key: ""}}]
["recv", "node1"]
```

### restart

```text
["send", "node1", {form: "put", input: {key: "項目563"}}]
["recv", "node1"]
["kill", "node1"]
["boot", "node1", "node"]
["send", "node1", {form: "put", input: {key: "項目483"}}]
["recv", "node1"]
["send", "node1", {form: "put", input: {key: "項目493"}}]
["recv", "node1"]
["flushing", "node1"]
["landing", "node1"]
```

## bulk ごとの準備 (store が埋まるまで繰り返す 1 回分)

### bulk 0

```text
なし
```

### bulk 1

```text
["send", "node1", {form: "put", input: {key: "long 1000003 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}}]
["recv", "node1"]
["flushing", "node1"]
["landing", "node1"]
```

### bulk 2

```text
["send", "node1", {form: "put", input: {key: "long 1000003 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}}]
["recv", "node1"]
["flushing", "node1"]
["landing", "node1"]
```

## 最後の turn

### tail

```text
["flushing", "node1"]
["landing", "node1"]
["audit", "node1"]
["kill", "node1"]
["boot", "node1", "node"]
["audit", "node1"]
```

## step の中身

### boot

```text
00 boot    [$node, $kind]
01 span    [$node]
02 forget  [$node]
03 say     [{ok: null, error: ""}] ⇒ @out
04 if      [$load, "!=", null] → 06
05 call    [$node, $vm, "apply", $load] ⇒ @out
06 tally   [$store, $node, $actor] ⇒ @io
07 list    [$store] ⇒ @ls
08 bump    [[$home, ".version"], 0] ⇒ @ver
09 if      [memo[forms/$kind/$vm], "=", null] → 12
10 call    [$node, $vm, "forms", null] ⇒ @form
11 set     [["forms/", $kind, "/", $vm], @form.ok]
12 if      [@out.error, "=", ""] → 59
13 if      [$isVolatile, "=", true] → 29
14 if      [$hasHome, "=", true] → 29
15 fork    [$twinHome, $probeHome]
16 kill    [$probe]
17 boot    [$probe, $kind]
18 if      [$load, "!=", null] → 20
19 call    [$probe, $vm, "apply", $load]
20 call    [$probe, $vm, "dump", null] ⇒ @tmp
21 hash    [@tmp.ok] ⇒ @mate
22 fork    [$home, $probeHome]
23 kill    [$probe]
24 boot    [$probe, $kind]
25 if      [$load, "!=", null] → 27
26 call    [$probe, $vm, "apply", $load]
27 call    [$probe, $vm, "dump", null] ⇒ @tmp
28 hash    [@tmp.ok] ⇒ @firm
29 fork    [$home, $twinHome]
30 fork    [$homeMirror, $twinHomeMirror]
31 kill    [$twin]
32 boot    [$twin, $kind]
33 if      [$load, "!=", null] → 35
34 call    [$twin, $vm, "apply", $load]
35 if      [$hasTwin, "=", true] → 39
36 call    [$twin, $vm, "dump", null] ⇒ @dump
37 hash    [@dump.ok] ⇒ @sum
38 jump    → 43
39 call    [$node, $vm, "dump", null] ⇒ @dump
40 if      [@dump.error, "!=", ""] → 42
41 call    [$node, $vm, "dump", null] ⇒ @dump
42 hash    [@dump.ok] ⇒ @sum
43 find    [memo[$home.saved], @sum] ⇒ @at
44 pick    [memo[$home.tails], @at] ⇒ @tmp
45 join    [[$home, ".log"], @tmp]
46 if      [$hasPure, "=", true] → 59
47 call    [$pure, $vm, "dump", null] ⇒ @tmp
48 hash    [@tmp.ok] ⇒ @pure
49 if      [@pure, "!=", @sum] → 59
50 fork    ["", $pureHome]
51 kill    [$pure]
52 boot    [$pure, $kind]
53 if      [$load, "!=", null] → 55
54 call    [$pure, $vm, "apply", $load]
55 batch   [$pure, "apply", memo[$home.log]]
56 call    [$pure, $vm, "dump", null] ⇒ @tmp
57 hash    [@tmp.ok] ⇒ @pure
58 differ  [@dump.ok, @tmp.ok] ⇒ @diff
59 if      [@io.fail, "=", 0] → 61
60 check   ["available", [@out.error, "=", ""], "boot resolves when no fault was injected", "", @out.error]
61 if      [@out.error, "=", ""] → 79
62 check   ["count", [@io.wrote, "=", 0], "boot does not write to the store", "", @io]
63 check   ["count", [@io.repeat, "=", 0], "boot does not read the same range twice", "", @io]
64 if      [$bootMax, ">=", 0] → 66
65 check   ["count", [@io.get, "<=", $bootMax], "boot stays within the declared limit of GET", "", @io]
66 if      [$hasHome, "=", true] → 77
67 if      [memo[$home.saved], "!=", null] → 77
68 if      [$isVolatile, "=", true] → 102
69 if      [memo[$node.sync], "!=", false] → 77
70 has     [memo[$home.saved], @firm] ⇒ @tmp
71 if      [@firm, "=", @mate] → 73
72 say     [true] ⇒ @tmp
73 check   ["atomic", [@tmp, "=", true], "what boots from the store alone equals the store of the fault-free world or a save in flight", "", [@firm, @mate, memo[$home.saved]]]
74 jump    → 77
75 has     [memo[$home.saved], @sum] ⇒ @tmp
76 check   ["atomic", [@tmp, "=", true], "what boots equals a confirmed save or a save in flight", "", [@sum, memo[$home.saved]]]
77 if      [$hasPure, "=", true] → 79
78 check   ["replay", [@sum, "=", @pure], "what boots equals an instance that was given the same inputs without the store", "", @diff]
79 bill    ["boot", @io, @ls]
80 reach   [@io.faults]
81 set     [[$node, ".flying"], false]
82 set     [[$node, ".sent"], []]
83 if      [@out.error, "=", ""] → 111
84 reach   [[["boot:ok"], ["kind:", $kind]]]
85 reach   [@ls.shape]
86 set     [[$node, ".open"], true]
87 set     [[$node, ".seen"], @ver]
88 if      [$hasHome, "=", true] → 110
89 set     [[$node, ".lost"], memo[$node.sync]]
90 set     [[$node, ".sync"], true]
91 if      [$isVolatile, "=", true] → 94
92 if      [memo[$node.lost], "=", false] → 94
93 set     [[$node, ".sync"], false]
94 set     [[$node, ".tail"], []]
95 set     [[$node, ".wrote"], 0]
96 set     [[$home, ".saved"], [@sum]]
97 set     [[$home, ".firm"], @sum]
98 set     [[$home, ".tails"], [[]]]
99 if      [$isVolatile, "=", true] → 102
100 set     [[$home, ".saved"], [@firm]]
101 set     [[$home, ".firm"], @firm]
102 if      [@ls.bytes, "=", 0] → 105
103 set     [[$node, ".wrote"], 1]
104 set     [[$home, ".firm"], null]
105 if      [$evict, ">", 0] → 107
106 alarm   [[$node, ":evict"], $evict, [["kill", $node]], "reset"]
107 if      [$hasPure, "=", true] → 110
108 if      [@sum, "!=", @pure] → 110
109 set     [[$node, ".sync"], false]
110 jump    → 113
111 reach   [[["boot:error"]]]
112 set     [[$node, ".open"], false]
113 say     [@out]
```

### kill

```text
00 span    [$node]
01 kill    [$node]
02 kill    [$twin]
03 tally   [$store, $node, $actor] ⇒ @io
04 bill    ["wait.end", {now: $now, dirty: null, fed: memo[$node.fed], wrote: 0}]
05 bill    ["feed", @io]
06 bump    [[$store, ".version"], @io.wrote]
07 if      [@io.wrote, ">", 0] → 09
08 set     [[$owner, ".seen"], memo[$store.version]]
09 set     [[$node, ".open"], false]
10 set     [[$node, ".flying"], false]
11 set     [[$node, ".dirty"], null]
12 set     [[$node, ".fed"], null]
13 disarm  [[$node, ":"]]
14 reach   [[["kill"]]]
```

### send

```text
00 if      [memo[$node.open], "=", true] → 12
01 if      [memo[$owner.open], "=", true] → 12
02 call    [$node, $vm, "compile", $payload] ⇒ @a
03 call    [$node, $vm, "compile", $payload] ⇒ @b
04 hash    [@a] ⇒ @ha
05 hash    [@b] ⇒ @hb
06 span    [$node]
07 cast    [$node, $vm, "apply", $payload]
08 push    [[$node, ".sent"], $payload]
09 set     [[$node, ".loose"], $mode]
10 if      [$lag, ">", 0] → 12
11 pause   [$lag]
12 if      [memo[$node.open], "=", true] → 15
13 if      [memo[$owner.open], "=", true] → 15
14 check   ["compile", [@ha, "=", @hb], "the same input compiles to the same bytes", "", [@a, @b]]
```

### recv

```text
00 shift   [[$node, ".sent"]] ⇒ @form
01 if      [memo[$node.open], "=", true] → 29
02 if      [memo[$owner.open], "=", true] → 29
03 if      [@form, "!=", ""] → 29
04 settle  [$node] ⇒ @out
05 tally   [$store, $node, $actor] ⇒ @io
06 smell   [@out.error] ⇒ @bad
07 say     [0] ⇒ @at
08 if      [memo[$owner.sync], "=", true] → 29
09 if      [@out.error, "!=", "pending"] → 29
10 if      [@io.fail, "=", 0] → 16
11 call    [$twin, $vm, "apply", @form] ⇒ @twin
12 call    [$pure, $vm, "apply", @form]
13 digest  [$mirror] ⇒ @d1
14 digest  [$twinMirror] ⇒ @d2
15 jump    → 29
16 call    [$owner, $vm, "dump", null] ⇒ @dump
17 if      [@dump.error, "!=", ""] → 19
18 call    [$owner, $vm, "dump", null] ⇒ @dump
19 hash    [@dump.ok] ⇒ @now
20 call    [$ownerRef, $vm, "dump", null] ⇒ @tmp
21 hash    [@tmp.ok] ⇒ @pend
22 if      [@now, "!=", @pend] → 29
23 call    [$twin, $vm, "apply", @form] ⇒ @twin
24 call    [$pure, $vm, "apply", @form]
25 call    [$ownerRef, $vm, "dump", null] ⇒ @tmp
26 hash    [@tmp.ok] ⇒ @pend
27 say     [1] ⇒ @at
28 mark    ["fault:applied"]
29 if      [memo[$node.open], "=", true] → 48
30 if      [memo[$owner.open], "=", true] → 48
31 if      [@form, "!=", ""] → 48
32 check   ["available", [@out.error, "!=", "pending"], "a call resolves", "", @form]
33 check   ["robust", [@bad, "=", false], "no internal exception reaches the caller", "", @out.error]
34 if      [$feedMax, ">=", 0] → 36
35 check   ["count", [@io.wrote, "<=", $feedMax], "an input other than a save stays within the declared limit of PUT", "", @io]
36 if      [memo[$owner.sync], "=", true] → 48
37 if      [@out.error, "!=", "pending"] → 48
38 if      [@io.fail, "=", 0] → 47
39 if      [$hasTwin, "=", true] → 44
40 if      [memo[$node.loose], "=", ""] → 44
41 hash    [@out] ⇒ @ha
42 hash    [@twin] ⇒ @hb
43 check   ["replay", [@ha, "=", @hb], "the same input returns what the fault-free twin returns", "", [@form, @out, @twin]]
44 if      [$hasMirror, "=", true] → 48
45 check   ["replay", [@d1, "=", @d2], "the store holds the same bytes as the store of the twin", "", [@d1, @d2]]
46 jump    → 48
47 check   ["atomic", [@now, "=", @pend], "after an input refused by a fault the content is the state before or the state after", "", [@form, @out.error]]
48 if      [memo[$node.open], "=", true] → 75
49 if      [memo[$owner.open], "=", true] → 75
50 if      [@form, "!=", ""] → 75
51 learn   [$vm, @form, @out]
52 bill    ["feed", @io]
53 reach   [@io.faults]
54 if      [@out.error, "=", "pending"] → 58
55 set     [[$owner, ".sync"], false]
56 reach   [[["feed:pending"]]]
57 jump    → 75
58 if      [@at, "=", 0] → 61
59 if      [@out.error, "=", ""] → 69
60 reach   [[["feed:ok"]]]
61 bump    [[$owner, ".wrote"], 1]
62 push    [[$owner, ".tail"], [$vm, @form]]
63 if      [$saves, "=", true] → 69
64 bill    ["wait.feed", {now: $now, dirty: memo[$owner.dirty], fed: memo[$owner.fed], wrote: 0}]
65 set     [[$owner, ".dirty"], $now]
66 set     [[$owner, ".fed"], $now]
67 alarm   [[$owner, ":idle"], $idle, [["flushing", $owner], ["landing", $owner]], "reset"]
68 alarm   [[$owner, ":max"], $max, [["flushing", $owner], ["landing", $owner]], "keep"]
69 if      [$evict, ">", 0] → 71
70 alarm   [[$owner, ":evict"], $evict, [["kill", $owner]], "reset"]
71 if      [@io.fail, ">", 0] → 75
72 if      [memo[$owner.sync], "=", true] → 75
73 if      [@now, "!=", @pend] → 75
74 set     [[$owner, ".sync"], false]
75 say     [@out]
```

### flushing

```text
00 if      [memo[$node.open], "=", true] → 41
01 if      [memo[$owner.open], "=", true] → 41
02 if      [$flush, "!=", null] → 41
03 if      [$isVolatile, "=", true] → 12
04 fork    [$twinHome, $probeHome]
05 kill    [$probe]
06 boot    [$probe, $kind]
07 if      [$load, "!=", null] → 09
08 call    [$probe, $vm, "apply", $load]
09 call    [$probe, $vm, "dump", null] ⇒ @tmp
10 hash    [@tmp.ok] ⇒ @firm
11 set     [[$home, ".saved"], [@firm]]
12 call    [$twin, $vm, "apply", $flush] ⇒ @twin
13 call    [$pure, $vm, "apply", $flush]
14 call    [$ref, $vm, "dump", null] ⇒ @tmp
15 hash    [@tmp.ok] ⇒ @pend
16 if      [$isVolatile, "=", true] → 24
17 fork    [$twinHome, $probeHome]
18 kill    [$probe]
19 boot    [$probe, $kind]
20 if      [$load, "!=", null] → 22
21 call    [$probe, $vm, "apply", $load]
22 call    [$probe, $vm, "dump", null] ⇒ @tmp
23 hash    [@tmp.ok] ⇒ @pend
24 set     [[$node, ".pend"], @pend]
25 set     [[$node, ".same"], false]
26 if      [memo[$home.firm], "=", @pend] → 28
27 set     [[$node, ".same"], true]
28 set     [[$node, ".keep"], memo[$owner.tail]]
29 push    [[$node, ".keep"], [$vm, $flush]]
30 if      [memo[$owner.sync], "=", true] → 34
31 push    [[$home, ".saved"], @pend]
32 push    [[$home, ".tails"], memo[$node.keep]]
33 jump    → 35
34 set     [[$home, ".saved"], null]
35 span    [$node]
36 cast    [$node, $vm, "apply", $flush]
37 park    [$node] ⇒ @tmp
38 set     [[$node, ".flying"], true]
39 if      [@tmp, "=", ""] → 41
40 free    ["arrive"]
```

### landing

```text
00 if      [memo[$node.flying], "=", true] → 17
01 settle  [$node] ⇒ @out
02 tally   [$store, $node, $actor] ⇒ @io
03 list    [$store] ⇒ @ls
04 bump    [[$home, ".version"], 0] ⇒ @ver
05 smell   [@out.error] ⇒ @bad
06 if      [@io.wrote, ">", 0] → 17
07 fork    [$home, $probeHome]
08 kill    [$probe]
09 boot    [$probe, $kind]
10 call    [$probe, $vm, "apply", $load] ⇒ @probe
11 call    [$probe, $vm, "verify", null] ⇒ @fit
12 call    [$probe, $vm, "dump", null] ⇒ @dump
13 hash    [@dump.ok] ⇒ @sum
14 if      [@sum, "!=", memo[$node.pend]] → 17
15 call    [$ref, $vm, "dump", null] ⇒ @tmp
16 differ  [@dump.ok, @tmp.ok] ⇒ @diff
17 if      [memo[$node.flying], "=", true] → 40
18 check   ["available", [@out.error, "!=", "pending"], "a save resolves", "", @out]
19 check   ["robust", [@bad, "=", false], "no internal exception reaches the caller", "", @out.error]
20 check   ["count", [@io.repeat, "=", 0], "a save does not read the same range twice", "", @io]
21 if      [$saveMax, ">=", 0] → 23
22 check   ["count", [@io.put, "<=", $saveMax], "one save stays within the declared limit of PUT", "", @io]
23 if      [$isVolatile, "=", false] → 27
24 if      [memo[$owner.wrote], "=", 0] → 27
25 if      [@out.error, "=", ""] → 27
26 check   ["count", [@io.put, "=", 0], "a save without a change does not PUT", "", @io]
27 if      [memo[$node.same], "=", true] → 31
28 if      [memo[$owner.sync], "=", true] → 31
29 if      [@out.error, "=", ""] → 31
30 check   ["count", [@io.put, "=", 0], "a save whose content equals the last save does not PUT", "", @io]
31 if      [@io.fail, "=", 0] → 34
32 if      [memo[$node.seen], "=", @ver] → 34
33 check   ["available", [@out.error, "=", ""], "a save resolves when no fault was injected and the node has read the latest", "", @out.error]
34 if      [@io.wrote, ">", 0] → 40
35 check   ["writer", [memo[$node.seen], "=", @ver], "a PUT by a node that has not read the write of another node does not enter the store", "", [memo[$node.seen], @ver]]
36 check   ["intact", [@probe.error, "=", ""], "a copy of the store boots", "", @probe.error]
37 check   ["intact", [@fit.error, "=", ""], "a copy of the store passes its own check", "", @fit]
38 if      [memo[$owner.sync], "=", true] → 40
39 check   ["durable", [@sum, "=", memo[$node.pend]], "what boots from a copy of the store after a save equals the content at that save", "", @diff]
40 if      [memo[$node.flying], "=", true] → 75
41 set     [[$node, ".flying"], false]
42 bill    ["flush", @io, @ls]
43 bill    ["wait.save", {now: $now, dirty: memo[$owner.dirty], fed: null, wrote: @io.wrote}]
44 if      [memo[$owner.dirty], "!=", null] → 46
45 set     [[$owner, ".dirty"], $now]
46 reach   [@io.faults]
47 reach   [@ls.shape]
48 bump    [[$home, ".version"], @io.wrote]
49 if      [@io.wrote, ">", 0] → 51
50 set     [[$node, ".seen"], memo[$home.version]]
51 if      [@out.error, "=", "pending"] → 53
52 set     [[$owner, ".sync"], false]
53 if      [@out.error, "=", ""] → 73
54 if      [@io.wrote, "=", 0] → 58
55 reach   [[["flush:idle"]]]
56 if      [memo[$node.seen], "=", @ver] → 75
57 jump    → 60
58 reach   [[["flush:wrote"]]]
59 set     [[$node, ".seen"], memo[$home.version]]
60 join    [[$home, ".log"], memo[$node.keep]]
61 set     [[$owner, ".tail"], []]
62 set     [[$owner, ".wrote"], 0]
63 set     [[$owner, ".dirty"], null]
64 set     [[$home, ".tails"], [[]]]
65 disarm  [[$node, ":idle"]]
66 disarm  [[$node, ":max"]]
67 set     [[$home, ".saved"], null]
68 set     [[$home, ".firm"], null]
69 if      [memo[$owner.sync], "=", true] → 75
70 set     [[$home, ".saved"], [memo[$node.pend]]]
71 set     [[$home, ".firm"], memo[$node.pend]]
72 jump    → 75
73 reach   [[["flush:error"]]]
74 set     [[$home, ".firm"], null]
75 say     [@out]
```

### audit

```text
00 if      [memo[$node.open], "=", true] → 14
01 if      [memo[$owner.open], "=", true] → 14
02 call    [$node, $vm, "verify", null] ⇒ @fit
03 if      [@fit.error, "!=", ""] → 05
04 call    [$node, $vm, "verify", null] ⇒ @fit
05 call    [$node, $vm, "dump", null] ⇒ @dump
06 if      [@dump.error, "!=", ""] → 08
07 call    [$node, $vm, "dump", null] ⇒ @dump
08 hash    [@dump.ok] ⇒ @sum
09 call    [$ref, $vm, "dump", null] ⇒ @tmp
10 hash    [@tmp.ok] ⇒ @pend
11 differ  [@dump.ok, @tmp.ok] ⇒ @diff
12 digest  [$mirror] ⇒ @d1
13 digest  [$twinMirror] ⇒ @d2
14 if      [memo[$node.open], "=", true] → 22
15 if      [memo[$owner.open], "=", true] → 22
16 check   ["intact", [@fit.error, "=", ""], "the node passes its own check", "", @fit]
17 if      [memo[$owner.sync], "=", true] → 22
18 if      [$ref, "!=", ""] → 20
19 check   ["replay", [@sum, "=", @pend], "the content equals an instance that was given the same inputs without faults", "", @diff]
20 if      [$hasMirror, "=", true] → 22
21 check   ["replay", [@d1, "=", @d2], "the store holds the same bytes as the store of the twin", "", [@d1, @d2]]
```

### settle

```text
00 if      [memo[$node.open], "=", true] → 08
01 if      [memo[$owner.open], "=", true] → 08
02 call    [$owner, $vm, "dump", null] ⇒ @dump
03 if      [@dump.error, "!=", ""] → 05
04 call    [$owner, $vm, "dump", null] ⇒ @dump
05 hash    [@dump.ok] ⇒ @sum
06 call    [$ownerRef, $vm, "dump", null] ⇒ @tmp
07 hash    [@tmp.ok] ⇒ @pend
08 if      [memo[$node.open], "=", true] → 14
09 if      [memo[$owner.open], "=", true] → 14
10 if      [memo[$owner.sync], "=", true] → 14
11 if      [@sum, "!=", @pend] → 14
12 set     [[$owner, ".sync"], false]
13 reach   [[["crowd:diverged"]]]
```

### ask

```text
00 call    [$node, $vm, "apply", $payload] ⇒ @out
01 say     [@out]
```

### learn

```text
00 batch   [$node, "compile", $entries] ⇒ @tmp
01 admit   [["forms/", $kind, "/", $vm], $cases, @tmp]
```

### check

```text
00 check   [$axis, $cond, $note, "", $seen]
```

### tick

```text
00 tick    [$seconds]
```

### until

```text
00 until   [$end]
```

### clock

```text
00 clock   [$at]
```

### fail

```text
00 fail    [$store, $verb, $nth, $key]
01 reach   [[["armed:", $verb]]]
```

### hold

```text
00 hold    [$store, $verb, $key]
01 reach   [[["armed:hold"]]]
```

### release

```text
00 free    [$mode] ⇒ @free
01 if      [@free, "!=", ""] → 06
02 reach   [[["release:", $mode]]]
03 if      [@free.isApplied, "=", true] → 06
04 if      [@free.isAlive, "=", false] → 06
05 bump    [[@free.store, ".version"], 1]
```

### copy

```text
00 fork    [$store, $name]
```

### paste

```text
00 fork    [$name, $store, $keys]
```

### note

```text
00 note    [$text]
```

### mark

```text
00 mark    [$name]
```
