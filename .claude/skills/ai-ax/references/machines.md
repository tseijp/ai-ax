# compiler が executor に渡す命令 (生存性の定量化)

コードから生成した file。直接は編集しない。

`reductions.md` の命令と 1 行ずつ対応する。右の列はコードから取った根拠で、「判定なし」は機械でまだ確かめていない命令。

## 記述の削減

| 命令 | 計測値 |
| --- | --- |
| 1 file は 100 行を目安にし、130 行を超えないでください | 130 行を超える file 0 件 |
| 1 package は src に entry point の他 7 file まで、Directed Acyclic Graph の edge は 3 本までにしてください | src の file 最大 7 (上限 7)、edge 最大 3 (上限 3)、share の違反 0 件 |
| package tree 全体で、宣言的な declarative code を 250K token までにしてください | depth 最大 8 (上限 8)、package 156、declarative 20471 行 (token は未計測) |
| 同じような機能を 2 箇所のコードに実装しないでください | 判定なし |
| 同じ階層の declarative と procedural は、行数の比を 1 : 1 に近づけてください | declarative 20471 行 : procedural 12390 行 = 1 : 0.61、compiler 12823 行 : executor 8256 行 = 1 : 0.64 |
| 行数が増える変更は、同じ変更で削除した行数を machines.md の計測値で示せない限り採用しないでください | 判定なし |

## 成果物の削減

| 命令 | 計測値 |
| --- | --- |
| wasm の binary size は virtual machine ごとに計測し、増加した変更は増分を報告してください | wasm 17 個、合計 3502549 bytes、最大 684732 bytes (db/packages/declarative/compiler) |
| executor の opcode は、backend の primitive operation と同数までにしてください | core 15 種、server/db 36 種、server/r2 32 種、server/ui 6 種 |
| logical な命令 1 つが compile される program の instruction 数を計測してください | server/db 36 本、instruction 339 行、server/r2 18 本、instruction 264 行 |
| 外部の dependency は、package tree の中で import する package を 1 つに限定してください | 外部の package 12 種、2 つ以上の package から直接使われる外部の package 5 種 |
| runtime に保持する量 (memory、page cache、undo log) に上限を置いてください | 判定なし |
| wasm の binary size、opcode の種類、program の instruction 数のどれかが増える変更は、machines.md の変更前後の計測値を並べて報告してください | 判定なし |

## 行数と分岐

| kind | role | ts の package | ts の行 | ts の分岐 (if と ?:) | rs の package | rs の行 | rs の分岐 (if と match) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| declarative | compiler | 6 | 256 | 16 | 27 | 10626 | 798 |
| declarative | executor | 32 | 2955 | 319 | 0 | 0 | 0 |
| declarative | other | 19 | 3379 | 436 | 8 | 3255 | 196 |
| procedural | compiler | 0 | 0 | 0 | 7 | 1941 | 119 |
| procedural | executor | 9 | 1776 | 270 | 11 | 3525 | 202 |
| procedural | other | 18 | 2459 | 267 | 19 | 2689 | 137 |

| area | ts の package | rs の package | declarative の行 | procedural の行 | compiler の行 | executor の行 |
| --- | --- | --- | --- | --- | --- | --- |
| client | 41 | 11 | 6061 | 3426 | 4809 | 3554 |
| core | 5 | 3 | 924 | 211 | 488 | 481 |
| hono | 5 | 3 | 511 | 61 | 267 | 247 |
| server | 19 | 34 | 7417 | 4664 | 7259 | 3974 |
| test | 6 | 0 | 2303 | 409 | 0 | 0 |
| chore | 2 | 13 | 3255 | 1555 | 0 | 0 |
| share | 6 | 8 | 0 | 2064 | 0 | 0 |

## 幅と depth の上位

entry point の file を除く。1 つの src に 8 file 以上、depth 9 以上、package の edge 4 本以上、file 同士の循環は規則の違反。

| package | file | 1 file が使う file の最大 | 1 file を使う file の最大 | depth | package の edge |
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

## core

```text
00 say
01 set
02 del
03 wipe
04 dev
05 unless
06 dump
07 load
08 if
09 jump
10 hold
11 free
12 go
13 get
14 bind
```

## server/db

```text
00 sql
01 read
02 begin
03 commit
04 schema
05 view
06 show
07 touch
08 set
09 splice
10 drop
11 track
12 log
13 slide
14 undo
15 same
16 keep
17 open
18 get
19 load
20 patch
21 pack
22 put
23 adopt
24 lose
25 stat
26 when
27 jump
28 need
29 say
30 ask
31 next
32 fail
33 spread
34 wear
35 seat
```

### server/db open

```text
00 get     [0, 0, 2097152] p5= ⇒ @1
01 when    [@1.tag, "!=", null] p2=38 p5=
02 need    [@1.kind, "store corrupt"] p5=
03 when    [@1.kind, "=", 1] p2=5 p5=
04 when    [@1.pages, ">", 512] p2=23 p5=
05 get     [1, 0, 2097152] p5= ⇒ @2
06 when    [@2.tag, "!=", null] p2=23 p5=
07 need    [@2.kind, "store corrupt"] p5=
08 when    [@2.gen, ">", @1.gen] p2=23 p5=
09 when    [@2.kind, "=", 2] p2=20 p5=
10 when    [@1.kind, "=", 1] p2=37 p5=
11 when    [@2.base, "=", @1.tag] p2=37 p5=
12 load    [0, false] p5= ⇒ @9
13 need    [@9, "store corrupt"] p5=
14 when    [@2.size, ">", 2097152] p2=17 p5=
15 get     [1, 2097152, null] p5= ⇒ @8
16 need    [@8, "store stale"] p5=
17 patch   1 p5= ⇒ @8
18 need    [@8, "store corrupt"] p5=
19 jump    p5= → 39
20 load    [1, false] p5= ⇒ @9
21 need    [@9, "store corrupt"] p5=
22 jump    p5= → 39
23 when    [@1.kind, "=", 2] p2=34 p5=
24 when    [@2.kind, "=", 1] p2=37 p5=
25 when    [@1.base, "=", @2.tag] p2=37 p5=
26 load    [1, false] p5= ⇒ @9
27 need    [@9, "store corrupt"] p5=
28 when    [@1.size, ">", 2097152] p2=31 p5=
29 get     [0, 2097152, null] p5= ⇒ @8
30 need    [@8, "store stale"] p5=
31 patch   0 p5= ⇒ @8
32 need    [@8, "store corrupt"] p5=
33 jump    p5= → 39
34 load    [0, false] p5= ⇒ @9
35 need    [@9, "store corrupt"] p5=
36 jump    p5= → 39
37 fail    "store diverged" p5=
38 load    p5=
39 open    p5=
40 sql     ["pragma page_size = 4096", []] p5=
41 sql     ["pragma journal_mode = memory", []] p5=
42 sql     ["pragma temp_store = memory", []] p5=
43 sql     ["pragma max_page_count = 8192", []] p5=
44 sql     ["pragma foreign_keys = off", []] p5=
45 sql     ["pragma cache_spill = on", []] p5=
46 sql     ["create table if not exists \"_style\" (\"page\" text collate nocase not null, \"row\" integer not null, \"col\" text collate nocase not null, \"name\" text not null, \"value\" text not null, primary key (\"page\", \"row\", \"col\", \"name\")) without rowid", []] p5=
47 sql     ["create table if not exists \"_mark\" (\"page\" text collate nocase not null, \"row\" integer not null, \"col\" text collate nocase not null, \"start\" integer not null, \"stop\" integer not null, \"name\" text not null, \"value\" text not null, primary key (\"page\", \"row\", \"col\", \"start\", \"name\")) without rowid", []] p5=
48 sql     ["create table if not exists \"_meta\" (\"key\" text not null primary key, \"value\" text not null) without rowid", []] p5=
49 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
```

### server/db save

```text
00 stat    p5=[object Object] ⇒ @1
01 when    [@1.dirty, ">", 0] p2=33 p5=
02 when    [@1.doubt, "!=", null] p2=12 p5=
03 get     [@1.doubt.slot, 0, 32] p5= ⇒ @2
04 when    [@2.gen, "=", @1.doubt.gen] p2=8 p5=
05 when    [@2.sum, "=", @1.doubt.sum] p2=8 p5=
06 adopt   [@1.doubt.slot, @2.tag] p5=
07 jump    p5= → 10
08 when    [@2.tag, "=", @1.doubt.tag] p2=32 p5=
09 lose    p5=
10 stat    p5= ⇒ @1
11 when    [@1.dirty, ">", 0] p2=33 p5=
12 say     [@1.other, @1.spare] p5= ⇒ @3
13 when    [@1.kind, "=", 1] p2=16 p5=
14 when    [@1.base, ">", 512] p2=16 p5=
15 jump    p5= → 17
16 say     [@1.head, @1.tag] p5= ⇒ @3
17 when    [@1.base, ">", 512] p2=22 p5=
18 when    [@1.next, "<", 512] p2=21 p5=
19 pack    [2, @1.gen, @1.root, @3] p5= ⇒ @4
20 jump    p5= → 28
21 fail    "store full" p5=
22 when    [@1.lack, ">", 0] p2=27 p5=
23 get     [@1.image, 0, null] p5= ⇒ @2
24 when    [@2.tag, "=", @1.root] p2=32 p5=
25 load    [@1.image, true] p5= ⇒ @9
26 need    [@9, "store corrupt"] p5=
27 pack    [1, @1.gen, null, @3] p5= ⇒ @4
28 put     [@3.0, @3.1] p5= ⇒ @5
29 when    [@5, "!=", null] p2=32 p5=
30 adopt   [@3.0, @5] p5=
31 jump    p5= → 33
32 fail    "store conflict" p5=
33 stat    p5=
```

### server/db verify

```text
00 stat    p5= ⇒ @1
01 when    [@1.lack, ">", 0] p2=6 p5=
02 get     [@1.image, 0, null] p5= ⇒ @2
03 when    [@2.tag, "=", @1.root] p2=8 p5=
04 load    [@1.image, true] p5= ⇒ @9
05 need    [@9, "store corrupt"] p5=
06 sql     ["pragma integrity_check", []] p5=
07 jump    p5= → 09
08 fail    "store conflict" p5=
```

### server/db window

```text
00 view    ["$id/rows", ["rows/$page", "shown/$page", "cells/$page/$below", "cells/$page/$equal", "cells/$page/$scan", "cells/$page/$by"], ["_id", $cols], ["select \"_id\", \"$cols\" from \"$page\" where (\"$below\" < ? or \"_id\" in (select \"value\" ->> 0 from json_each(?))) and (\"$equal\" = ? or \"_id\" in (select \"value\" ->> 0 from json_each(?))) and (instr(lower(\"$scan\"), ?) > 0 or \"_id\" in (select \"value\" ->> 0 from json_each(?))) order by case when \"$by\" > '' and not \"$by\" glob '*[^0-9.]*' then cast(\"$by\" as real) when \"$by\" glob '[-+ ¥￥$.0-9]*' and not trim(\"$by\", ' +-¥￥$%円') glob '*[^0-9.,]*' then cast(replace(replace(ltrim(\"$by\", ' ￥$+'), '¥', ''), ',', '') as real) when \"$by\" glob '[12][0-9][0-9][0-9][-/年][0-9]*' and not \"$by\" glob '?????[0-9][0-9][0-9]*' then (cast(\"$by\" as integer) * 12 + cast(substr(\"$by\", 6) as integer)) * 31 + cast(substr(ltrim(substr(\"$by\", 6), '0123456789'), 2) as integer) + cast(substr(ltrim(substr(ltrim(substr(\"$by\", 6), '0123456789'), 2), '0123456789'), 2) as integer) / 24.0 when \"$by\" > '' then 9e307 else -9e999 end desc, \"$by\" collate nocase desc, \"_id\" limit ? offset ?", [$below, "[[1000000012]]", $equal, "[[1000000012]]", $search, "[[1000000012]]", $size, $skip]], null] p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object]
01 view    ["$id/styles", ["rows/$page", "cells/$page/$below", "cells/$page/$equal", "cells/$page/$scan", "cells/$page/$by", "_style/$page"], null, ["select \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and (\"row\" = ? or \"row\" in (select \"value\" from json_each(?))) order by \"row\", \"col\", \"name\"", [$page, 0]], "$id/rows"] p5=
02 view    ["$id/marks", ["rows/$page", "cells/$page/$below", "cells/$page/$equal", "cells/$page/$scan", "cells/$page/$by", "_mark/$page"], null, ["select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" in (select \"value\" from json_each(?)) order by \"row\", \"col\", \"start\", \"name\"", [$page]], "$id/rows"] p5=
03 view    ["$id/last", ["rows/$page", "cells/$page/$below", "cells/$page/$equal", "cells/$page/$scan"], null, ["select count(\"_id\") - 1 from \"$page\" where (\"$below\" < ? or \"_id\" in (select \"value\" ->> 0 from json_each(?))) and (\"$equal\" = ? or \"_id\" in (select \"value\" ->> 0 from json_each(?))) and (instr(lower(\"$scan\"), ?) > 0 or \"_id\" in (select \"value\" ->> 0 from json_each(?)))", [$below, "[[1000000012]]", $equal, "[[1000000012]]", $search, "[[1000000012]]"]], null] p5=
04 view    ["$id/above", ["rows/$page"], null, ["select \"_id\", (select min(\"_id\") from \"$page\") from \"$page\" where \"_id\" < ? order by \"_id\" desc limit ? offset ?", [$top, $size, 0]], null] p5=
05 show    ["$id/cols", [[$id, "4", "text"], [$page, "4", "text"], [$size, "4", "text"], [$first, "4", "text"], [$cols, "4", "text"], [$top, "4", "text"], [$skip, "4", "text"], [$by, "4", "text"], [$desc, "4", "text"], [$search, "4", "text"], [$scan, "4", "text"], [$below, "4", "text"], [$keep, "4", "text"], [$equal, "4", "text"]]] p5=
06 show    ["$id/page", [[$page, $skip]]] p5=
07 track   [$id, {type: "window", id: $id, page: $page, size: $size, first: $first, cols: [$cols], top: $top, skip: $skip, by: $by, desc: true, search: $search, scan: [$scan], below: [$below, $below], keep: $keep, equal: [$equal, $equal]}] p5=
```

### server/db read

```text
00 sql     ["select \"_id\", \"$cols\" from \"$page\" order by \"_id\" limit ? offset ?", [1, 0]] p5=[object Object],[object Object],[object Object] ⇒ @1
01 sql     ["select \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and \"row\" in (select \"_id\" from \"$page\" order by \"_id\" limit ? offset ?) and \"col\" = ? order by \"row\", \"col\", \"name\"", [$page, 1, 0, $cols]] p5= ⇒ @2
02 sql     ["select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" in (select \"_id\" from \"$page\" order by \"_id\" limit ? offset ?) and \"col\" = ? order by \"row\", \"col\", \"start\", \"name\"", [$page, 1, 0, $cols]] p5= ⇒ @3
03 say     {cols: [$cols], rows: @1, styles: @2, marks: @3} p5=
```

### server/db seat

```text
00 sql     ["select ifnull((select n from (select \"_id\", row_number() over ( order by \"_id\") - 1 n from \"$page\") where \"_id\" = ?), -1)", [$row]] p5=[object Object],[object Object],[object Object] ⇒ @1
01 say     @1.0.0 p5=
```

### server/db find

```text
00 say     "$page 2" p5=[object Object],[object Object],[object Object],[object Object]
```

### server/db leave

```text
00 drop    $id p5=[object Object]
```

### server/db page.add

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object],[object Object]
01 sql     ["create table \"$page 2\" (\"_id\" integer primary key autoincrement, \"$names\" text)", []] p5=
02 log     [$id, ["page", "$page 2"], null, [[$names], [], [], []], $turn] p5=
03 say     "$page 2" p5=
04 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
05 commit  ["commit", null] p5=
```

### server/db page.del

```text
00 sql     ["select \"_id\", \"$id\", \"$page\", \"$turn\" from \"$page\" order by \"_id\"", []] p5=[object Object],[object Object],[object Object] ⇒ @1
01 sql     ["select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? order by \"row\", \"col\", \"start\", \"name\"", [$page]] p5= ⇒ @2
02 sql     ["select \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? order by \"row\", \"col\", \"name\"", [$page]] p5= ⇒ @3
03 log     [$id, ["page", $page], [[$id, $page, $turn], @1, @2, @3], null, $turn] p5=
04 begin   ["begin", null] p5=
05 sql     ["drop table \"$page\"", []] p5=
06 sql     ["delete from \"_style\" where \"page\" = ?", [$page]] p5=
07 sql     ["delete from \"_mark\" where \"page\" = ?", [$page]] p5=
08 slide   ["lose", $page] p5=
09 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
10 commit  ["commit", null] p5=
```

### server/db page.name

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object],[object Object]
01 sql     ["alter table \"$page\" rename to \"$name\"", []] p5=
02 sql     ["update \"_style\" set \"page\" = ? where \"page\" = ?", [$name, $page]] p5=
03 sql     ["update \"_mark\" set \"page\" = ? where \"page\" = ?", [$name, $page]] p5=
04 slide   ["page", $page, $name] p5=
05 log     [$id, ["title", $name], $page, $name, $turn] p5=
06 say     $name p5=
07 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
08 commit  ["commit", null] p5=
```

### server/db page.copy

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object],[object Object],[object Object]
01 sql     ["create table \"$name\" (\"_id\" integer primary key autoincrement, \"$id\" text, \"$page\" text, \"$bare\" text, \"$turn\" text)", []] p5=
02 slide   ["copy", $page, $name] p5=
03 sql     ["insert into \"_style\" select ?, \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and \"row\" = ?", [$name, $page, 0]] p5=
04 sql     ["insert into \"_mark\" select ?, \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" = ?", [$name, $page, 0]] p5=
05 sql     ["select \"_id\", \"$id\", \"$page\", \"$bare\", \"$turn\" from \"$name\" order by \"_id\"", []] p5= ⇒ @1
06 sql     ["select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? order by \"row\", \"col\", \"start\", \"name\"", [$name]] p5= ⇒ @2
07 sql     ["select \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? order by \"row\", \"col\", \"name\"", [$name]] p5= ⇒ @3
08 log     [$id, ["page", $name], null, [[$id, $page, $bare, $turn], @1, @2, @3], $turn] p5=
09 say     $name p5=
10 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
11 commit  ["commit", null] p5=
```

### server/db col.add

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object]
01 sql     ["alter table \"$page\" add column \"$col 2\" text", []] p5=
02 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") values (?, ?, ?, ?, ?) on conflict (\"page\", \"row\", \"col\", \"name\") do update set \"value\" = excluded.\"value\" where \"value\" is not excluded.\"value\"", [$page, 0, $id, "order", 1]] p5=
03 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") values (?, ?, ?, ?, ?) on conflict (\"page\", \"row\", \"col\", \"name\") do update set \"value\" = excluded.\"value\" where \"value\" is not excluded.\"value\"", [$page, 0, $page, "order", 2]] p5=
04 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") values (?, ?, ?, ?, ?) on conflict (\"page\", \"row\", \"col\", \"name\") do update set \"value\" = excluded.\"value\" where \"value\" is not excluded.\"value\"", [$page, 0, $col, "order", 3]] p5=
05 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") values (?, ?, ?, ?, ?) on conflict (\"page\", \"row\", \"col\", \"name\") do update set \"value\" = excluded.\"value\" where \"value\" is not excluded.\"value\"", [$page, 0, "$col 2", "order", 4]] p5=
06 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") values (?, ?, ?, ?, ?) on conflict (\"page\", \"row\", \"col\", \"name\") do update set \"value\" = excluded.\"value\" where \"value\" is not excluded.\"value\"", [$page, 0, $before, "order", 5]] p5=
07 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") values (?, ?, ?, ?, ?) on conflict (\"page\", \"row\", \"col\", \"name\") do update set \"value\" = excluded.\"value\" where \"value\" is not excluded.\"value\"", [$page, 0, $styles, "order", 6]] p5=
08 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") values (?, ?, ?, ?, ?) on conflict (\"page\", \"row\", \"col\", \"name\") do update set \"value\" = excluded.\"value\" where \"value\" is not excluded.\"value\"", [$page, 0, $turn, "order", 7]] p5=
09 sql     ["insert into \"_style\" (\"page\", \"col\", \"row\", \"name\", \"value\") values (?, ?, ?, ?, ?) on conflict (\"page\", \"row\", \"col\", \"name\") do update set \"value\" = excluded.\"value\" where \"value\" is not excluded.\"value\"", [$page, "$col 2", 0, $styles, $styles]] p5=
10 log     [$id, ["col", $page, null, "$col 2"], null, [[], [], [[0, $styles, $styles]], $before], $turn] p5=
11 say     ["$col 2"] p5=
12 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
13 commit  ["commit", null] p5=
```

### server/db col.del

```text
00 sql     ["select \"_id\", \"$col\" from \"$page\" where \"$col\" is not ? order by \"_id\"", [null]] p5=[object Object],[object Object],[object Object],[object Object] ⇒ @1
01 sql     ["select \"row\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"col\" = ? order by \"row\", \"start\", \"name\"", [$page, $col]] p5= ⇒ @2
02 sql     ["select \"row\", \"name\", \"value\" from \"_style\" where \"page\" = ? and \"col\" = ? and \"name\" is not ? order by \"row\", \"name\"", [$page, $col, "order"]] p5= ⇒ @3
03 log     [$id, ["col", $page, null, $col], [@1, @2, @3, $turn], null, $turn] p5=
04 begin   ["begin", null] p5=
05 sql     ["alter table \"$page\" drop column \"$col\"", []] p5=
06 sql     ["delete from \"_style\" where \"page\" = ? and \"col\" = ?", [$page, $col]] p5=
07 sql     ["delete from \"_mark\" where \"page\" = ? and \"col\" = ?", [$page, $col]] p5=
08 slide   ["lose", $page, $col] p5=
09 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
10 commit  ["commit", null] p5=
```

### server/db col.name

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object],[object Object],[object Object]
01 sql     ["alter table \"$page\" rename column \"$col\" to \"$name\"", []] p5=
02 sql     ["update \"_style\" set \"col\" = ? where \"page\" = ? and \"col\" = ?", [$name, $page, $col]] p5=
03 sql     ["update \"_mark\" set \"col\" = ? where \"page\" = ? and \"col\" = ?", [$name, $page, $col]] p5=
04 slide   ["col", $page, $col, $name] p5=
05 log     [$id, ["name", $page], $col, $name, $turn] p5=
06 say     $name p5=
07 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
08 commit  ["commit", null] p5=
```

### server/db col.clear

```text
00 sql     ["select \"_id\" from \"$page\" where \"$col\" is not ? order by \"_id\"", [null]] p5=[object Object],[object Object],[object Object],[object Object] ⇒ @1
01 sql     ["select \"_id\", \"$col\" from \"$page\" where \"_id\" in (select \"value\" ->> 0 from json_each(?)) order by \"_id\"", [@1]] p5= ⇒ @2
02 sql     ["select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) and \"col\" = ? order by \"row\", \"col\", \"start\", \"name\"", [$page, @1, $col]] p5= ⇒ @3
03 begin   ["begin", null] p5=
04 sql     ["insert into \"$page\" (\"_id\", \"$col\") with i(k, id) as materialized (select \"key\", \"value\" ->> 0 from json_each(?)) select i.id, j.\"value\" ->> 0 from json_each(?) j join i on i.k % ? = j.\"key\" where true on conflict (\"_id\") do update set \"$col\" = excluded.\"$col\" returning \"_id\"", [@1, "[[null]]", 1]] p5= ⇒ @4
05 sql     ["delete from \"_mark\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) and \"col\" = ?", [$page, @1, $col]] p5=
06 sql     ["select \"_id\", \"$col\" from \"$page\" where \"_id\" in (select \"value\" ->> 0 from json_each(?)) order by \"_id\"", [@4]] p5= ⇒ @5
07 wear    [@2, @5, [$col], @3] p5= ⇒ @7
08 sql     ["insert into \"_mark\" (\"page\", \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\") select ?, j.\"value\" ->> 0, j.\"value\" ->> 1, j.\"value\" ->> 2, j.\"value\" ->> 3, j.\"value\" ->> 4, j.\"value\" ->> 5 from json_each(?) j", [$page, @7]] p5=
09 sql     ["select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) and \"col\" = ? order by \"row\", \"col\", \"start\", \"name\"", [$page, @4, $col]] p5= ⇒ @6
10 log     [$id, ["block", $page], [[$col], @2, @3], [[$col], @5, @6], $turn] p5=
11 touch   ["_mark/$page", "rows/$page"] p5=
12 commit  ["commit", null] p5=
```

### server/db row.add

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object]
01 sql     ["update \"$page\" set \"_id\" = -(\"_id\" + ?) where \"_id\" >= ?", [2, $at]] p5=
02 sql     ["update \"$page\" set \"_id\" = -(\"_id\" + ?) where \"_id\" < ?", [0, 0]] p5=
03 sql     ["update \"_style\" set \"row\" = -(\"row\" + ?) where \"row\" >= ? and \"page\" = ?", [2, $at, $page]] p5=
04 sql     ["update \"_style\" set \"row\" = -(\"row\" + ?) where \"row\" < ? and \"page\" = ?", [0, 0, $page]] p5=
05 sql     ["update \"_mark\" set \"row\" = -(\"row\" + ?) where \"row\" >= ? and \"page\" = ?", [2, $at, $page]] p5=
06 sql     ["update \"_mark\" set \"row\" = -(\"row\" + ?) where \"row\" < ? and \"page\" = ?", [0, 0, $page]] p5=
07 sql     ["update \"sqlite_sequence\" set \"seq\" = \"seq\" + 2 where \"name\" = '$page' and \"seq\" >= 1000000002", []] p5=
08 slide   ["row", $page, $at, $at, 1] p5=
09 slide   ["row", $page, $at, $at, 1] p5=
10 sql     ["insert into \"$page\" (\"_id\", \"$id\", \"$page\", \"$at\", \"$size\", \"$cells\", \"$now\", \"$turn\") values (?, ?, ?, ?, ?, ?, ?, ?)", [$at, null, null, null, null, $cells, null, null]] p5=
11 log     [$id, ["gap", $page, $at], null, [[$id, $page, $at, $size, $cells, $now, $turn], [$at, null, null, null, null, $cells, null, null], [], []], $turn] p5=
12 sql     ["insert into \"$page\" (\"_id\", \"$id\", \"$page\", \"$at\", \"$size\", \"$cells\", \"$now\", \"$turn\") values (?, ?, ?, ?, ?, ?, ?, ?)", [$size, null, null, null, null, $cells, null, null]] p5=
13 log     [$id, ["gap", $page, $size], null, [[$id, $page, $at, $size, $cells, $now, $turn], [$size, null, null, null, null, $cells, null, null], [], []], $turn] p5=
14 say     [[$at], [$size]] p5=
15 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
16 commit  ["commit", null] p5=
```

### server/db row.copy

```text
00 sql     ["select \"_id\", \"$id\", \"$page\", \"$row\", \"$turn\" from \"$page\" where \"_id\" = ?", [$row]] p5=[object Object],[object Object],[object Object],[object Object] ⇒ @1
01 sql     ["select \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" = ? order by \"col\", \"start\", \"name\"", [$page, $row]] p5= ⇒ @2
02 need    [@1.0, "no row: 1000000002"] p5=
03 sql     ["select \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and \"row\" = ? and \"col\" is not ? order by \"col\", \"name\"", [$page, $row, ""]] p5= ⇒ @5
04 begin   ["begin", null] p5=
05 sql     ["insert into \"$page\" (\"$id\", \"$page\", \"$row\", \"$turn\") values (?, ?, ?, ?) returning \"_id\"", [@1.0.1, @1.0.2, @1.0.3, @1.0.4]] p5= ⇒ @4
06 sql     ["insert into \"_mark\" select ?, ?, \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" = ? and \"col\" is not ?", [$page, @4.0.0, $page, $row, ""]] p5=
07 sql     ["insert into \"_style\" select ?, ?, \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and \"row\" = ? and \"col\" is not ?", [$page, @4.0.0, $page, $row, ""]] p5=
08 log     [$id, ["row", $page, @4.0.0], [[$id, $page, $row, $turn], null, [], []], [[$id, $page, $row, $turn], [@4.0.0, @1.0.1, @1.0.2, @1.0.3, @1.0.4], @2, @5], $turn] p5=
09 say     [[@4.0.0]] p5=
10 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
11 commit  ["commit", null] p5=
```

### server/db row.del

```text
00 sql     ["select \"_id\" from \"$page\" where \"_id\" in (select \"value\" ->> 0 from json_each(?)) order by \"_id\"", ["[[1000000002]]"]] p5=[object Object],[object Object],[object Object],[object Object],[object Object] ⇒ @1
01 need    [@1.0, "no row: 1000000002"] p5=
02 sql     ["select \"_id\", \"$id\", \"$page\", \"$row\", \"$view\", \"$turn\" from \"$page\" where \"_id\" in (select \"value\" ->> 0 from json_each(?)) order by \"_id\"", [@1]] p5= ⇒ @2
03 sql     ["select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) order by \"row\", \"col\", \"start\", \"name\"", [$page, @1]] p5= ⇒ @3
04 sql     ["select \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) order by \"row\", \"col\", \"name\"", [$page, @1]] p5= ⇒ @4
05 begin   ["begin", null] p5=
06 sql     ["delete from \"$page\" where \"_id\" in (select \"value\" ->> 0 from json_each(?))", [@1]] p5=
07 sql     ["delete from \"_mark\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?))", [$page, @1]] p5=
08 sql     ["delete from \"_style\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?))", [$page, @1]] p5=
09 slide   ["lost", $page, @1] p5=
10 log     [$id, ["block", $page], [[$id, $page, $row, $view, $turn], @2, @3, @4], [[$id, $page, $row, $view, $turn], [], [], []], $turn] p5=
11 say     @1 p5=
12 touch   ["_mark/$page", "_style/$page", "rows/$page"] p5=
13 commit  ["commit", null] p5=
```

### server/db row.clear

```text
00 sql     ["select \"_id\", \"$id\", \"$page\", \"$row\", \"$turn\" from \"$page\" where \"_id\" = ?", [$row]] p5=[object Object],[object Object],[object Object],[object Object] ⇒ @1
01 sql     ["select \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" = ? order by \"col\", \"start\", \"name\"", [$page, $row]] p5= ⇒ @2
02 sql     ["select \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and \"row\" = ? order by \"col\", \"name\"", [$page, $row]] p5= ⇒ @3
03 need    [@1.0, "no row: 1000000002"] p5=
04 begin   ["begin", null] p5=
05 sql     ["update \"$page\" set \"$id\" = ?, \"$page\" = ?, \"$row\" = ?, \"$turn\" = ? where \"_id\" = ? and ((\"$id\" is not ? or \"$page\" is not ?) or (\"$row\" is not ? or \"$turn\" is not ?))", [null, null, null, null, $row, null, null, null, null]] p5=
06 sql     ["delete from \"_mark\" where \"page\" = ? and \"row\" = ?", [$page, $row]] p5=
07 sql     ["select \"_id\", \"$id\", \"$page\", \"$row\", \"$turn\" from \"$page\" where \"_id\" = ? order by \"_id\"", [$row]] p5= ⇒ @4
08 log     [$id, ["row", $page, $row], [[$id, $page, $row, $turn], @1.0, @2, @3], [[$id, $page, $row, $turn], @4.0, [], @3], $turn] p5=
09 touch   ["_mark/$page", "cells/$page/$id", "cells/$page/$page", "cells/$page/$row", "cells/$page/$turn", "shown/$page"] p5=
10 commit  ["commit", null] p5=
```

### server/db cell

```text
00 sql     ["select \"$col\" from \"$page\" where \"_id\" = ?", [$row]] p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object] ⇒ @1
01 sql     ["select \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" = ? and \"col\" = ? order by \"start\", \"name\"", [$page, $row, $col]] p5= ⇒ @2
02 need    [@1.0, "no row: 1000000002"] p5=
03 same    [[@1.0.0, @2], [$was, []], [{type: "cell", id: $id, page: $page, row: $row, col: $col, text: $text, marks: [[0, 1, "link", $marks]], was: {text: $was, marks: []}, now: $now, turn: $turn, held: [@1.0.0, @2]}]] p5=
04 begin   ["begin", null] p5=
05 sql     ["update \"$page\" set \"$col\" = ? where \"_id\" = ? and \"$col\" is not ?", [$text, $row, $text]] p5=
06 sql     ["delete from \"_mark\" where \"page\" = ? and \"row\" = ? and \"col\" = ?", [$page, $row, $col]] p5=
07 sql     ["insert into \"_mark\" (\"page\", \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\") values (?, ?, ?, ?, ?, ?, ?)", [$page, $row, $col, 0, 1, "link", $marks]] p5=
08 log     [$id, ["cell", $page, $row, $col, true], [@1.0.0, @2, null], [$text, [[0, 1, "link", $marks]], null], $turn] p5=
09 set     ["shown/$page", $row, $col, $text] p5=
10 splice  ["_mark/$page", [$row, $col], [[$row, $col, 0, 1, "link", $marks]]] p5=
11 touch   ["cells/$page/$col"] p5=
12 commit  ["commit", null] p5=
```

### server/db cells

```text
00 sql     ["select \"_id\" from \"$page\" where \"_id\" >= ? order by \"_id\" limit ? offset ?", [$row, 1, 0]] p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object] ⇒ @1
01 sql     ["with r(id, top) as (select max(\"_id\") filter (where \"_id\" = 1000000002), ifnull(max(\"_id\"), 0) from \"$page\") select id from r where id is not null or top + 1 = 1000000002", []] p5= ⇒ @7
02 need    [@7.0, "no row: 1000000002"] p5=
03 same    [@1.0.0, @7.0.0, [{type: "late"}]] p5=
04 sql     ["select \"_id\", \"$cols\" from \"$page\" where \"_id\" in (select \"value\" ->> 0 from json_each(?)) order by \"_id\"", [@1]] p5= ⇒ @2
05 sql     ["select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) and \"col\" = ? order by \"row\", \"col\", \"start\", \"name\"", [$page, @1, $cols]] p5= ⇒ @3
06 begin   ["begin", null] p5=
07 sql     ["insert into \"$page\" (\"_id\", \"$cols\") with i(k, id) as materialized (select \"key\", \"value\" ->> 0 from json_each(?)) select i.id, j.\"value\" ->> 0 from json_each(?) j left join i on i.k = j.\"key\" where true on conflict (\"_id\") do update set \"$cols\" = excluded.\"$cols\" returning \"_id\"", [@1, "[[\"$rows\"]]"]] p5= ⇒ @4
08 sql     ["delete from \"_mark\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) and \"col\" = ?", [$page, @1, $cols]] p5=
09 sql     ["select \"_id\", \"$cols\" from \"$page\" where \"_id\" in (select \"value\" ->> 0 from json_each(?)) order by \"_id\"", [@4]] p5= ⇒ @5
10 seat    [@4, [], 1] p5= ⇒ @8
11 sql     ["insert into \"_mark\" (\"page\", \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\") select ?, j.\"value\" ->> 0, j.\"value\" ->> 1, j.\"value\" ->> 2, j.\"value\" ->> 3, j.\"value\" ->> 4, j.\"value\" ->> 5 from json_each(?) j", [$page, @8]] p5=
12 sql     ["select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) and \"col\" = ? order by \"row\", \"col\", \"start\", \"name\"", [$page, @4, $cols]] p5= ⇒ @6
13 log     [$id, ["block", $page], [[$cols], @2, @3], [[$cols], @5, @6], $turn] p5=
14 sql     ["select \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) and \"col\" = ? order by \"row\", \"col\", \"name\"", [$page, @4, $cols]] p5= ⇒ @7
15 sql     ["delete from \"_style\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) and \"col\" = ?", [$page, @4, $cols]] p5=
16 seat    [@4, [[0, $cols, "link", $looks]], 1] p5= ⇒ @8
17 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") select ?, j.\"value\" ->> 0, j.\"value\" ->> 1, j.\"value\" ->> 2, j.\"value\" ->> 3 from json_each(?) j", [$page, @8]] p5=
18 sql     ["select \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) and \"col\" = ? order by \"row\", \"col\", \"name\"", [$page, @4, $cols]] p5= ⇒ @9
19 log     [$id, ["paint", $page, null, null, null, false], [[$cols], @4, @7], [[$cols], @4, @9], $turn] p5=
20 say     @4 p5=
21 touch   ["_mark/$page", "_style/$page", "rows/$page"] p5=
22 commit  ["commit", null] p5=
```

### server/db paint

```text
00 sql     ["select \"_id\" from \"$page\" where \"_id\" in (select \"value\" ->> 0 from json_each(?)) order by \"_id\"", ["[[1000000002]]"]] p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object] ⇒ @1
01 need    [@1.0, "no row: 1000000002"] p5=
02 sql     ["select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) and \"col\" = ? and \"name\" = ? order by \"row\", \"col\", \"name\"", [$page, @1, $cols, "link"]] p5= ⇒ @2
03 begin   ["begin", null] p5=
04 sql     ["delete from \"_mark\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) and \"col\" = ? and \"name\" = ?", [$page, @1, $cols, "link"]] p5=
05 sql     ["select \"_id\", \"$cols\" from \"$page\" where \"_id\" in (select \"value\" ->> 0 from json_each(?)) order by \"_id\"", [@1]] p5= ⇒ @3
06 spread  [@3, [$cols], true, ["link", $value]] p5= ⇒ @4
07 sql     ["insert into \"_mark\" (\"page\", \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\") select ?, j.\"value\" ->> 0, j.\"value\" ->> 1, j.\"value\" ->> 2, j.\"value\" ->> 3, j.\"value\" ->> 4, j.\"value\" ->> 5 from json_each(?) j", [$page, @4]] p5=
08 sql     ["select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" in (select \"value\" ->> 0 from json_each(?)) and \"col\" = ? and \"name\" = ? order by \"row\", \"col\", \"name\"", [$page, @1, $cols, "link"]] p5= ⇒ @5
09 log     [$id, ["paint", $page, null, null, "link", true], [[$cols], @1, @2], [[$cols], @1, @5], $turn] p5=
10 say     @1 p5=
11 touch   ["_mark/$page"] p5=
12 commit  ["commit", null] p5=
```

### server/db style

```text
00 sql     ["select \"_id\" from \"$page\" where \"_id\" = ?", [$row]] p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object] ⇒ @2
01 need    [@2.0, "no row: 1000000002"] p5=
02 sql     ["select \"value\" from \"_style\" where \"page\" = ? and \"row\" = ? and \"col\" = ? and \"name\" = ?", [$page, $row, $col, $name]] p5= ⇒ @1
03 begin   ["begin", null] p5=
04 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") values (?, ?, ?, ?, ?) on conflict (\"page\", \"row\", \"col\", \"name\") do update set \"value\" = excluded.\"value\" where \"value\" is not excluded.\"value\"", [$page, $row, $col, $name, $value]] p5=
05 log     [$id, ["style", $page, $row, $col, $name, true], @1.0.0, $value, $turn] p5=
06 touch   ["_style/$page"] p5=
07 commit  ["commit", null] p5=
```

### server/db meta

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object],[object Object]
01 sql     ["insert into \"_meta\" (\"key\", \"value\") values (?, ?) on conflict (\"key\") do update set \"value\" = excluded.\"value\" where \"value\" is not excluded.\"value\"", [$key, $value]] p5=
02 touch   ["_meta"] p5=
03 commit  ["commit", null] p5=
```

### server/db import

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object]
01 sql     ["insert into \"$page\" (\"$names\") values (?)", [$rows]] p5=
02 sql     ["select \"_id\", \"$names\" from \"$page\" where \"_id\" > last_insert_rowid() - ? order by \"_id\"", [1]] p5= ⇒ @1
03 log     [$id, ["rows", $page], null, [[$names], @1], $turn] p5=
04 touch   ["rows/$page"] p5=
05 commit  ["commit", null] p5=
```

### server/db absorb

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object]
01 sql     ["insert into \"$page\" (\"$names\") values (?)", [$rows]] p5=
02 say     true p5=
03 touch   ["rows/$page"] p5=
04 commit  ["commit", null] p5=
```

### server/db undo

```text
00 undo    [$id, false] p5=[object Object]
01 next    @0 p5=
```

### server/db redo

```text
00 undo    [$id, true] p5=[object Object]
01 next    @0 p5=
```

### server/db blend

```text
00 keep    [$id, true, [$notes]] p5=[object Object],[object Object],[object Object]
```

### server/db log

```text
00 log     [$id, ["tree"], {}, {}, $turn] p5=[object Object],[object Object],[object Object],[object Object]
```

### server/db forget

```text
00 slide   ["forget"] p5=
```

### server/db sql

```text
00 read    [$text, [100, 10000000, 8388608], [19, 20, 21, 31, 33], ["_", "sqlite_"]] p5=[object Object]
```

### server/db exec

```text
00 begin   ["begin", null] p5=[object Object]
01 read    [$text, [100, 10000000, 8388608], [9, 18, 19, 20, 21, 23, 31, 33], ["_", "sqlite_"]] p5=
02 sql     ["select coalesce(group_concat(printf('delete from \"%w\" where \"page\" = %Q and \"row\" > 0 and \"row\" not in (select \"_id\" from \"%w\");', t.\"column1\", m.\"name\", m.\"name\"), ''), '') from \"sqlite_master\" m, (values ('_style'), ('_mark')) t where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_'", []] p5= ⇒ @9
03 sql     [@9.0.0, []] p5=
04 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
05 commit  ["commit", null] p5=
```

### server/db query

```text
00 sql     [$text, [$params], true] p5=[object Object],[object Object],[object Object]
```

### server/db apply

```text
00 begin   ["begin", null] p5=[object Object]
01 sql     [$steps, []] p5=
02 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
03 commit  ["commit", null] p5=
```

|  |
|  |
|  |

## server/r2

```text
00 when
01 jump
02 hold
03 sync
04 ready
05 head
06 taken
07 text
08 put
09 dirs
10 copy
11 move
12 drop
13 purge
14 shut
15 mirror
16 find
17 free
18 past
19 shift
20 pin
21 push
22 pop
23 set
24 more
25 show
26 splice
27 scan
28 grep
29 replay
30 say
31 fail
```

### server/r2 sync

```text
00 hold    p5=
01 sync    p5=
```

### server/r2 mirror

```text
00 hold    p5=[object Object]
01 head    [$path] p5= ⇒ @1
02 mirror  [@1] p5=
```

### server/r2 create

```text
00 hold    p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object]
01 ready   p5=
02 free    [$name, $parent] p5= ⇒ @1
03 taken   [@1, @1.kind] p5= ⇒ @3
04 when    [@3, "!=", null] p2=6 p5=
05 fail    ["occupied: ", @1] p5=
06 dirs    [@1] p5= ⇒ @6
07 when    [@6, "!=", null] p2=9 p5=
08 push    ["undo", {type: "remove", id: @6}, 20, $group] p5=
09 put     [[@1, ""], "", {kind: "page", site: true}] p5= ⇒ @2
10 mirror  [@2] p5=
11 push    ["undo", {type: "remove", id: @1}, 20, $group] p5=
12 set     ["redo", []] p5=
```

### server/r2 move

```text
00 hold    p5=[object Object],[object Object],[object Object],[object Object]
01 ready   p5=
02 find    [$id] p5= ⇒ @1
03 when    [@1, "!=", null] p2=26 p5=
04 when    [@1.trashed, "!=", true] p2=26 p5=
05 when    [@1.parent, "!=", $dir] p2=24 p5=
06 free    [@1.name, $dir] p5= ⇒ @2
07 taken   [@2, @1.kind] p5= ⇒ @3
08 when    [@3, "!=", null] p2=10 p5=
09 fail    ["occupied: ", @2] p5=
10 dirs    [@2] p5= ⇒ @6
11 when    [@6, "!=", null] p2=13 p5=
12 push    ["undo", {type: "remove", id: @6}, 20, null] p5=
13 move    [$id, @2] p5= ⇒ @4
14 when    [@1.kind, "=", "folder"] p2=16 p5=
15 put     [[@2, "/"], "", {kind: "folder"}] p5=
16 when    [@4, "=", 0] p2=19 p5=
17 when    [@1.kind, "!=", "folder"] p2=19 p5=
18 fail    ["missing: ", $id] p5=
19 shift   [$id, @2] p5=
20 push    ["undo", {type: "relocate", id: @2, to: $id}, 20, null] p5=
21 set     ["redo", []] p5=
22 say     {text: "moved", id: @2, name: @1.name, dir: $dir} p5=
23 jump    p5= → 27
24 say     {text: "already there", id: $id, dir: $dir} p5=
25 jump    p5= → 27
26 say     {text: "not found", id: $id} p5=
```

### server/r2 rename

```text
00 hold    p5=[object Object],[object Object],[object Object],[object Object]
01 ready   p5=
02 find    [$id] p5= ⇒ @1
03 when    [@1, "!=", null] p2=25 p5=
04 when    [@1.name, "!=", $name] p2=23 p5=
05 free    [$name, ""] p5= ⇒ @2
06 taken   [@2, @1.kind] p5= ⇒ @3
07 when    [@3, "!=", null] p2=9 p5=
08 fail    ["occupied: ", @2] p5=
09 dirs    [@2] p5= ⇒ @6
10 when    [@6, "!=", null] p2=12 p5=
11 push    ["undo", {type: "remove", id: @6}, 20, null] p5=
12 move    [$id, @2] p5= ⇒ @4
13 when    [@1.kind, "=", "folder"] p2=15 p5=
14 put     [[@2, "/"], "", {kind: "folder"}] p5=
15 when    [@4, "=", 0] p2=18 p5=
16 when    [@1.kind, "!=", "folder"] p2=18 p5=
17 fail    ["missing: ", $id] p5=
18 shift   [$id, @2] p5=
19 push    ["undo", {type: "relocate", id: @2, to: $id}, 20, null] p5=
20 set     ["redo", []] p5=
21 say     {text: "renamed", id: @2} p5=
22 jump    p5= → 26
23 say     {text: "renamed", id: $id} p5=
24 jump    p5= → 26
25 say     {text: "not found", id: $id} p5=
```

### server/r2 remove

```text
00 hold    p5=[object Object],[object Object],[object Object]
01 ready   p5=
02 find    [$id] p5= ⇒ @1
03 when    [@1, "!=", null] p2=28 p5=
04 when    [@1.trashed, "=", true] p2=8 p5=
05 purge   [$id] p5=
06 say     {text: "deleted", id: $id, name: @1.name} p5=
07 jump    p5= → 29
08 free    [@1.name, [".trash", "/", @1.parent]] p5= ⇒ @2
09 taken   [@2, @1.kind] p5= ⇒ @3
10 when    [@3, "!=", null] p2=12 p5=
11 fail    ["occupied: ", @2] p5=
12 dirs    [@2] p5= ⇒ @6
13 when    [@6, "!=", null] p2=15 p5=
14 push    ["undo", {type: "remove", id: @6}, 20, null] p5=
15 shut    [$id] p5=
16 move    [$id, @2] p5= ⇒ @4
17 when    [@1.kind, "=", "folder"] p2=19 p5=
18 put     [[@2, "/"], "", {kind: "folder"}] p5=
19 when    [@4, "=", 0] p2=22 p5=
20 when    [@1.kind, "!=", "folder"] p2=22 p5=
21 fail    ["missing: ", $id] p5=
22 shift   [$id, @2] p5=
23 push    ["undo", {type: "relocate", id: @2, to: $id}, 20, null] p5=
24 set     ["redo", []] p5=
25 shut    [@2] p5=
26 say     {text: "trashed", id: @2, name: @1.name} p5=
27 jump    p5= → 29
28 say     {text: "not found", id: $id} p5=
```

### server/r2 restore

```text
00 hold    p5=[object Object],[object Object],[object Object]
01 ready   p5=
02 find    [$id] p5= ⇒ @1
03 when    [@1, "!=", null] p2=23 p5=
04 when    [@1.trashed, "=", true] p2=23 p5=
05 free    [@1.name, @1.parent] p5= ⇒ @2
06 taken   [@2, @1.kind] p5= ⇒ @3
07 when    [@3, "!=", null] p2=9 p5=
08 fail    ["occupied: ", @2] p5=
09 dirs    [@2] p5= ⇒ @6
10 when    [@6, "!=", null] p2=12 p5=
11 push    ["undo", {type: "remove", id: @6}, 20, null] p5=
12 move    [$id, @2] p5= ⇒ @4
13 when    [@1.kind, "=", "folder"] p2=15 p5=
14 put     [[@2, "/"], "", {kind: "folder"}] p5=
15 when    [@4, "=", 0] p2=18 p5=
16 when    [@1.kind, "!=", "folder"] p2=18 p5=
17 fail    ["missing: ", $id] p5=
18 shift   [$id, @2] p5=
19 push    ["undo", {type: "relocate", id: @2, to: $id}, 20, null] p5=
20 set     ["redo", []] p5=
21 say     {text: "restored", id: @2, name: @1.name} p5=
22 jump    p5= → 24
23 say     {text: "not found", id: $id} p5=
```

### server/r2 relocate

```text
00 hold    p5=[object Object],[object Object],[object Object],[object Object]
01 ready   p5=
02 find    [$id] p5= ⇒ @1
03 when    [@1, "!=", null] p2=21 p5=
04 taken   [$to, @1.kind] p5= ⇒ @3
05 when    [@3, "!=", null] p2=7 p5=
06 fail    ["occupied: ", $to] p5=
07 dirs    [$to] p5= ⇒ @6
08 when    [@6, "!=", null] p2=10 p5=
09 push    ["undo", {type: "remove", id: @6}, 20, null] p5=
10 move    [$id, $to] p5= ⇒ @4
11 when    [@1.kind, "=", "folder"] p2=13 p5=
12 put     [[$to, "/"], "", {kind: "folder"}] p5=
13 when    [@4, "=", 0] p2=16 p5=
14 when    [@1.kind, "!=", "folder"] p2=16 p5=
15 fail    ["missing: ", $id] p5=
16 shift   [$id, $to] p5=
17 push    ["undo", {type: "relocate", id: $to, to: $id}, 20, null] p5=
18 set     ["redo", []] p5=
19 say     {text: "moved", id: $to} p5=
20 jump    p5= → 22
21 say     {text: "not found", id: $id} p5=
```

### server/r2 turn

```text
00 hold    p5=[object Object],[object Object],[object Object],[object Object]
01 ready   p5=
02 find    [$id] p5= ⇒ @1
03 when    [@1, "!=", null] p2=16 p5=
04 head    [[".ax/.past", "/", "page"]] p5= ⇒ @3
05 when    [@3, "!=", null] p2=14 p5=
06 past    p5= ⇒ @7
07 copy    [$id, [".ax/.past", "/", @7]] p5=
08 copy    [[".ax/.past", "/", "page"], $id] p5= ⇒ @4
09 mirror  [@4] p5=
10 push    ["undo", {type: "turn", id: $id, from: @7}, 20, null] p5=
11 set     ["redo", []] p5=
12 say     {text: "restored", id: $id} p5=
13 jump    p5= → 17
14 say     {text: "no longer kept", id: $id} p5=
15 jump    p5= → 17
16 say     {text: "not found", id: $id} p5=
```

### server/r2 empty

```text
00 hold    p5=
01 ready   p5=
02 drop    [".ax/.past"] p5=
03 purge   [".trash"] p5= ⇒ @1
04 say     {text: "emptied", count: @1} p5=
```

### server/r2 pin

```text
00 hold    p5=[object Object],[object Object],[object Object]
01 ready   p5=
02 find    [$id] p5= ⇒ @1
03 when    [@1, "!=", null] p2=9 p5=
04 pin     [$id] p5= ⇒ @2
05 push    ["undo", {type: "pin", id: $id}, 20, null] p5=
06 set     ["redo", []] p5=
07 say     {text: "pinned", id: $id, isPinned: @2} p5=
08 jump    p5= → 10
09 say     {text: "not found", id: $id} p5=
```

### server/r2 undo

```text
00 hold    p5=
01 ready   p5=
02 pop     ["undo"] p5= ⇒ @1
03 when    [@1, "!=", null] p2=6 p5=
04 replay  [@1, "redo"] p5=
05 jump    p5= → 07
06 say     {text: "nothing to undo"} p5=
```

### server/r2 redo

```text
00 hold    p5=
01 ready   p5=
02 pop     ["redo"] p5= ⇒ @1
03 when    [@1, "!=", null] p2=6 p5=
04 replay  [@1, "undo"] p5=
05 jump    p5= → 07
06 say     {text: "nothing to redo"} p5=
```

### server/r2 read

```text
00 text    [$path, 1048576] p5=[object Object],[object Object],[object Object],[object Object] ⇒ @1
01 when    [@1, "!=", null] p2=9 p5=
02 when    [@1.site, "=", null] p2=7 p5=
03 when    [@1.isBinary, "=", false] p2=7 p5=
04 show    [@1.text, 1048576, false] p5= ⇒ @2
05 say     {path: $path, size: @1.size, etag: @1.etag, truncated: @2.truncated, content: @2.content} p5=
06 jump    p5= → 10
07 say     {error: "binary_file", path: $path, size: @1.size} p5=
08 jump    p5= → 10
09 say     {error: "not_found", path: $path} p5=
```

### server/r2 write

```text
00 hold    p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object]
01 head    [$path] p5= ⇒ @3
02 when    [@3.4, "=", null] p2=28 p5=
03 when    [@3, "!=", null] p2=7 p5=
04 when    [@3.5, "!=", $etag] p2=7 p5=
05 say     {error: "etag_mismatch", etag: @3.5} p5=
06 jump    p5= → 31
07 when    [@3, "=", null] p2=20 p5=
08 ready   p5=
09 find    [$path] p5= ⇒ @1
10 when    [@1.kind, "!=", "folder"] p2=30 p5=
11 dirs    [$path] p5= ⇒ @6
12 when    [@6, "!=", null] p2=14 p5=
13 push    ["undo", {type: "remove", id: @6}, 20, null] p5=
14 put     [$path, $content, {kind: @3.3, type: "text/plain;charset=utf-8"}] p5= ⇒ @4
15 mirror  [@4] p5=
16 push    ["undo", {type: "remove", id: $path}, 20, null] p5=
17 set     ["redo", []] p5=
18 say     {path: $path, etag: @4.5, size: @4.1, created: true} p5=
19 jump    p5= → 31
20 past    p5= ⇒ @7
21 copy    [$path, [".ax/.past", "/", @7]] p5=
22 put     [$path, $content, {kind: @3.3, type: "text/plain;charset=utf-8"}] p5= ⇒ @4
23 mirror  [@4] p5=
24 push    ["undo", {type: "turn", id: $path, from: @7}, 20, null] p5=
25 set     ["redo", []] p5=
26 say     {path: $path, etag: @4.5, size: @4.1, created: false} p5=
27 jump    p5= → 31
28 say     {error: "binary_file", path: $path, size: @3.1} p5=
29 jump    p5= → 31
30 say     {error: "invalid_path", path: $path} p5=
```

### server/r2 edit

```text
00 hold    p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object]
01 text    [$path, null] p5= ⇒ @1
02 when    [@1, "!=", null] p2=23 p5=
03 when    [@1.site, "=", null] p2=21 p5=
04 when    [@1.isBinary, "=", false] p2=21 p5=
05 splice  [@1.text, $old_string, $new_string] p5= ⇒ @2
06 when    [@2.count, ">", 0] p2=17 p5=
07 when    [@2.count, "=", 1] p2=19 p5=
08 head    [$path] p5= ⇒ @3
09 past    p5= ⇒ @7
10 copy    [$path, [".ax/.past", "/", @7]] p5=
11 put     [$path, @2.text, {kind: @3.3, type: "text/plain;charset=utf-8"}] p5= ⇒ @4
12 mirror  [@4] p5=
13 push    ["undo", {type: "turn", id: $path, from: @7}, 20, null] p5=
14 set     ["redo", []] p5=
15 say     {path: $path, etag: @4.5, size: @4.1, diff: @2.diff} p5=
16 jump    p5= → 24
17 say     {error: "string_not_found", path: $path} p5=
18 jump    p5= → 24
19 say     {error: "multiple_matches", count: @2.count} p5=
20 jump    p5= → 24
21 say     {error: "binary_file", path: $path, size: @1.size} p5=
22 jump    p5= → 24
23 say     {error: "not_found", path: $path} p5=
```

### server/r2 glob

```text
00 scan    [[$pattern], 200] p5=[object Object],[object Object],[object Object] ⇒ @1
01 say     {pattern: $pattern, count: @1.0, files: @1.1} p5=
```

### server/r2 grep

```text
00 grep    [$pattern, [$glob], 200, 4194304] p5=[object Object],[object Object],[object Object],[object Object] ⇒ @1
01 when    [@1, "!=", null] p2=4 p5=
02 say     {pattern: $pattern, count: @1.0, matches: @1.1, truncated: @1.2} p5=
03 jump    p5= → 05
04 say     {error: "invalid_regex", pattern: $pattern} p5=
```

## server/ui

```text
00 set
01 del
02 move
03 say
04 fail
05 log
```
