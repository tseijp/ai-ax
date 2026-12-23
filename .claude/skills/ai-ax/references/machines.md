# compiler が executor に渡す命令

コードから生成した file。直接は編集しない。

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
```

### server/db open

```text
00 get     [0, 0, 0, 2097152] p5= ⇒ @1
01 when    [@1.tag, "!=", null] p2=36 p5=
02 need    [@1.kind, "store corrupt"] p5=
03 when    [@1.kind, "=", 1] p2=5 p5=
04 when    [@1.pages, ">", 512] p2=22 p5=
05 get     [0, 1, 0, 2097152] p5= ⇒ @2
06 when    [@2.tag, "!=", null] p2=22 p5=
07 need    [@2.kind, "store corrupt"] p5=
08 when    [@2.gen, ">", @1.gen] p2=22 p5=
09 when    [@2.kind, "=", 2] p2=19 p5=
10 when    [@1.kind, "=", 1] p2=35 p5=
11 when    [@2.base, "=", @1.tag] p2=35 p5=
12 load    [0, false] p5= ⇒ @9
13 need    [@9, "store corrupt"] p5=
14 get     [0, 1, 2097152, null] p5= ⇒ @8
15 need    [@8, "store stale"] p5=
16 patch   1 p5= ⇒ @8
17 need    [@8, "store corrupt"] p5=
18 jump    p5= → 37
19 load    [1, false] p5= ⇒ @9
20 need    [@9, "store corrupt"] p5=
21 jump    p5= → 37
22 when    [@1.kind, "=", 2] p2=32 p5=
23 when    [@2.kind, "=", 1] p2=35 p5=
24 when    [@1.base, "=", @2.tag] p2=35 p5=
25 load    [1, false] p5= ⇒ @9
26 need    [@9, "store corrupt"] p5=
27 get     [0, 0, 2097152, null] p5= ⇒ @8
28 need    [@8, "store stale"] p5=
29 patch   0 p5= ⇒ @8
30 need    [@8, "store corrupt"] p5=
31 jump    p5= → 37
32 load    [0, false] p5= ⇒ @9
33 need    [@9, "store corrupt"] p5=
34 jump    p5= → 37
35 fail    "store diverged" p5=
36 load    p5=
37 open    p5=
38 sql     ["pragma page_size = 4096", []] p5=
39 sql     ["pragma journal_mode = memory", []] p5=
40 sql     ["pragma temp_store = memory", []] p5=
41 sql     ["pragma max_page_count = 8192", []] p5=
42 sql     ["pragma foreign_keys = off", []] p5=
43 sql     ["pragma cache_spill = off", []] p5=
44 sql     ["create table if not exists \"_style\" (\"page\" text collate nocase not null, \"row\" integer not null, \"col\" text collate nocase not null, \"name\" text not null, \"value\" text not null, primary key (\"page\", \"row\", \"col\", \"name\")) without rowid", []] p5=
45 sql     ["create table if not exists \"_mark\" (\"page\" text collate nocase not null, \"row\" integer not null, \"col\" text collate nocase not null, \"start\" integer not null, \"stop\" integer not null, \"name\" text not null, \"value\" text not null, primary key (\"page\", \"row\", \"col\", \"start\", \"name\")) without rowid", []] p5=
46 sql     ["create table if not exists \"_meta\" (\"key\" text not null primary key, \"value\" text not null) without rowid", []] p5=
47 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
```

### server/db save

```text
00 stat    p5=[object Object] ⇒ @1
01 when    [@1.dirty, ">", 0] p2=33 p5=
02 when    [@1.doubt, "!=", null] p2=12 p5=
03 get     [0, @1.doubt.slot, 0, 32] p5= ⇒ @2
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
23 get     [0, @1.image, 0, null] p5= ⇒ @2
24 when    [@2.tag, "=", @1.root] p2=32 p5=
25 load    [@1.image, true] p5= ⇒ @9
26 need    [@9, "store corrupt"] p5=
27 pack    [1, @1.gen, null, @3] p5= ⇒ @4
28 put     [0, @3.0, @3.1] p5= ⇒ @5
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
02 get     [0, @1.image, 0, null] p5= ⇒ @2
03 when    [@2.tag, "=", @1.root] p2=8 p5=
04 load    [@1.image, true] p5= ⇒ @9
05 need    [@9, "store corrupt"] p5=
06 sql     ["pragma integrity_check", []] p5=
07 jump    p5= → 09
08 fail    "store conflict" p5=
```

### server/db publish

```text
00 stat    p5= ⇒ @1
01 when    [@1.lack, ">", 0] p2=6 p5=
02 get     [0, @1.image, 0, null] p5= ⇒ @2
03 when    [@2.tag, "=", @1.root] p2=12 p5=
04 load    [@1.image, true] p5= ⇒ @9
05 need    [@9, "store corrupt"] p5=
06 get     [1, 0, 0, 32] p5= ⇒ @2
07 pack    [1, @2.gen, null, null] p5= ⇒ @4
08 put     [1, 0, @2.tag] p5= ⇒ @5
09 when    [@5, "!=", null] p2=12 p5=
10 say     @4 p5=
11 jump    p5= → 13
12 fail    "store conflict" p5=
```

### server/db window

```text
00 view    ["$id/rows", ["rows/$page", "shown/$page", "cells/$page/$below", "cells/$page/$equal", "cells/$page/$scan", "cells/$page/$by"], ["_id", $cols], ["select \"_id\", \"$cols\" from \"$page\" where \"$below\" < ? and \"$equal\" = ? and instr(lower(\"$scan\"), ?) > 0 order by cast(\"$by\" as real) desc, \"_id\" limit ? offset ?", [$below, $equal, $search, $size, $skip]], null] p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object]
01 view    ["$id/styles", ["rows/$page", "cells/$page/$below", "cells/$page/$equal", "cells/$page/$scan", "cells/$page/$by", "_style/$page"], null, ["select \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and (\"row\" = ? or \"row\" in (select \"_id\" from \"$page\" where \"$below\" < ? and \"$equal\" = ? and instr(lower(\"$scan\"), ?) > 0 order by cast(\"$by\" as real) desc, \"_id\" limit ? offset ?)) order by \"row\", \"col\", \"name\"", [$page, 0, $below, $equal, $search, $size, $skip]], null] p5=
02 view    ["$id/marks", ["rows/$page", "cells/$page/$below", "cells/$page/$equal", "cells/$page/$scan", "cells/$page/$by", "_mark/$page"], null, ["select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" in (select \"_id\" from \"$page\" where \"$below\" < ? and \"$equal\" = ? and instr(lower(\"$scan\"), ?) > 0 order by cast(\"$by\" as real) desc, \"_id\" limit ? offset ?) order by \"row\", \"col\", \"start\", \"name\"", [$page, $below, $equal, $search, $size, $skip]], "$id/rows"] p5=
03 view    ["$id/last", ["rows/$page"], null, ["select max(\"_id\") from \"$page\"", []], null] p5=
04 show    ["$id/cols", [[$id, "4", "text"], [$page, "4", "text"], [$size, "4", "text"], [$first, "4", "text"], [$cols, "4", "text"], [$top, "4", "text"], [$skip, "4", "text"], [$by, "4", "text"], [$num, "4", "text"], [$desc, "4", "text"], [$search, "4", "text"], [$scan, "4", "text"], [$below, "4", "text"], [$equal, "4", "text"]]] p5=
05 show    ["$id/page", [[$page]]] p5=
06 track   [$id, {type: "window", id: $id, page: $page, size: $size, first: $first, cols: [$cols], top: $top, skip: $skip, by: $by, num: true, desc: true, search: $search, scan: [$scan], below: [$below, $below], equal: [$equal, $equal]}] p5=
```

### server/db leave

```text
00 drop    $id p5=[object Object]
```

### server/db page.add

```text
00 begin   ["begin", null] p5=[object Object],[object Object]
01 sql     ["create table \"$page\" (\"_id\" integer primary key autoincrement, \"$names\" text)", []] p5=
02 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
03 commit  ["commit", null] p5=
```

### server/db page.del

```text
00 begin   ["begin", null] p5=[object Object]
01 sql     ["drop table \"$page\"", []] p5=
02 sql     ["delete from \"_style\" where \"page\" = ?", [$page]] p5=
03 sql     ["delete from \"_mark\" where \"page\" = ?", [$page]] p5=
04 slide   ["gone", $page] p5=
05 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
06 commit  ["commit", null] p5=
```

### server/db page.name

```text
00 begin   ["begin", null] p5=[object Object],[object Object]
01 sql     ["alter table \"$page\" rename to \"$name\"", []] p5=
02 sql     ["update \"_style\" set \"page\" = ? where \"page\" = ?", [$name, $page]] p5=
03 sql     ["update \"_mark\" set \"page\" = ? where \"page\" = ?", [$name, $page]] p5=
04 slide   ["page", $page, $name] p5=
05 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
06 commit  ["commit", null] p5=
```

### server/db page.copy

```text
00 begin   ["begin", null] p5=[object Object],[object Object]
01 sql     ["create table \"$name\" (\"_id\" integer primary key autoincrement, \"$page\" text)", []] p5=
02 sql     ["insert into \"$name\" select \"_id\", \"$page\" from \"$page\"", []] p5=
03 sql     ["insert into \"_style\" select ?, \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ?", [$name, $page]] p5=
04 sql     ["insert into \"_mark\" select ?, \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ?", [$name, $page]] p5=
05 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
06 commit  ["commit", null] p5=
```

### server/db col.add

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object]
01 sql     ["alter table \"$page\" add column \"$col\" text", []] p5=
02 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
03 commit  ["commit", null] p5=
```

### server/db col.del

```text
00 begin   ["begin", null] p5=[object Object],[object Object]
01 sql     ["alter table \"$page\" drop column \"$col\"", []] p5=
02 sql     ["delete from \"_style\" where \"page\" = ? and \"col\" = ?", [$page, $col]] p5=
03 sql     ["delete from \"_mark\" where \"page\" = ? and \"col\" = ?", [$page, $col]] p5=
04 slide   ["gone", $page, $col] p5=
05 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
06 commit  ["commit", null] p5=
```

### server/db col.name

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object]
01 sql     ["alter table \"$page\" rename column \"$col\" to \"$name\"", []] p5=
02 sql     ["update \"_style\" set \"col\" = ? where \"page\" = ? and \"col\" = ?", [$name, $page, $col]] p5=
03 sql     ["update \"_mark\" set \"col\" = ? where \"page\" = ? and \"col\" = ?", [$name, $page, $col]] p5=
04 slide   ["col", $page, $col, $name] p5=
05 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
06 commit  ["commit", null] p5=
```

### server/db col.clear

```text
00 begin   ["begin", null] p5=[object Object],[object Object]
01 sql     ["update \"$page\" set \"$col\" = ? where \"$col\" is not ?", [null, null]] p5=
02 sql     ["delete from \"_mark\" where \"page\" = ? and \"col\" = ?", [$page, $col]] p5=
03 touch   ["_mark/$page", "cells/$page/$col", "shown/$page"] p5=
04 commit  ["commit", null] p5=
```

### server/db row.add

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object],[object Object],[object Object]
01 sql     ["update \"$page\" set \"_id\" = -(\"_id\" + ?) where \"_id\" >= ?", [1, $at]] p5=
02 sql     ["update \"$page\" set \"_id\" = -(\"_id\" + ?) where \"_id\" < ?", [0, 0]] p5=
03 sql     ["update \"_style\" set \"row\" = -(\"row\" + ?) where \"row\" >= ? and \"page\" = ?", [1, $at, $page]] p5=
04 sql     ["update \"_style\" set \"row\" = -(\"row\" + ?) where \"row\" < ? and \"page\" = ?", [0, 0, $page]] p5=
05 sql     ["update \"_mark\" set \"row\" = -(\"row\" + ?) where \"row\" >= ? and \"page\" = ?", [1, $at, $page]] p5=
06 sql     ["update \"_mark\" set \"row\" = -(\"row\" + ?) where \"row\" < ? and \"page\" = ?", [0, 0, $page]] p5=
07 sql     ["update \"sqlite_sequence\" set \"seq\" = \"seq\" + 1 where \"name\" = '$page' and \"seq\" >= 1000000002", []] p5=
08 slide   ["row", $page, $at] p5=
09 sql     ["insert into \"$page\" (\"_id\", \"$id\", \"$page\", \"$at\", \"$cells\", \"$now\") values (?, ?, ?, ?, ?, ?)", [$at, null, null, null, $cells, null]] p5=
10 log     [$id, ["gap", $page, $at], null, [[$id, $page, $at, $cells, $now], [$at, null, null, null, $cells, null], [], []]] p5=
11 say     [[$at]] p5=
12 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
13 commit  ["commit", null] p5=
```

### server/db row.del

```text
00 sql     ["select \"_id\", \"$id\", \"$page\", \"$row\" from \"$page\" where \"_id\" = ?", [$row]] p5=[object Object],[object Object],[object Object] ⇒ @1
01 sql     ["select \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" = ? order by \"col\", \"start\", \"name\"", [$page, $row]] p5= ⇒ @2
02 sql     ["select \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and \"row\" = ? order by \"col\", \"name\"", [$page, $row]] p5= ⇒ @3
03 need    [@1.0, "no row: 1000000002"] p5=
04 begin   ["begin", null] p5=
05 sql     ["delete from \"$page\" where \"_id\" = ?", [$row]] p5=
06 sql     ["delete from \"_mark\" where \"page\" = ? and \"row\" = ?", [$page, $row]] p5=
07 sql     ["delete from \"_style\" where \"page\" = ? and \"row\" = ?", [$page, $row]] p5=
08 log     [$id, ["row", $page, $row], [[$id, $page, $row], @1.0, @2, @3], [[$id, $page, $row], null, [], []]] p5=
09 touch   ["_mark/$page", "_style/$page", "rows/$page"] p5=
10 commit  ["commit", null] p5=
```

### server/db row.clear

```text
00 sql     ["select \"_id\", \"$id\", \"$page\", \"$row\" from \"$page\" where \"_id\" = ?", [$row]] p5=[object Object],[object Object],[object Object] ⇒ @1
01 sql     ["select \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" = ? order by \"col\", \"start\", \"name\"", [$page, $row]] p5= ⇒ @2
02 sql     ["select \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and \"row\" = ? order by \"col\", \"name\"", [$page, $row]] p5= ⇒ @3
03 need    [@1.0, "no row: 1000000002"] p5=
04 begin   ["begin", null] p5=
05 sql     ["update \"$page\" set \"$id\" = ?, \"$page\" = ?, \"$row\" = ? where \"_id\" = ? and (\"$id\" is not ? or (\"$page\" is not ? or \"$row\" is not ?))", [null, null, null, $row, null, null, null]] p5=
06 sql     ["delete from \"_mark\" where \"page\" = ? and \"row\" = ?", [$page, $row]] p5=
07 log     [$id, ["row", $page, $row], [[$id, $page, $row], @1.0, @2, @3], [[$id, $page, $row], [$row, null, null, null], [], @3]] p5=
08 touch   ["_mark/$page", "cells/$page/$id", "cells/$page/$page", "cells/$page/$row", "shown/$page"] p5=
09 commit  ["commit", null] p5=
```

### server/db cell

```text
00 sql     ["select \"$col\" from \"$page\" where \"_id\" = ?", [$row]] p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object],[object Object] ⇒ @1
01 sql     ["select \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" = ? and \"col\" = ? order by \"start\", \"name\"", [$page, $row, $col]] p5= ⇒ @2
02 need    [@1.0, "no row: 1000000002"] p5=
03 begin   ["begin", null] p5=
04 sql     ["update \"$page\" set \"$col\" = ? where \"_id\" = ? and \"$col\" is not ?", [$text, $row, $text]] p5=
05 sql     ["delete from \"_mark\" where \"page\" = ? and \"row\" = ? and \"col\" = ?", [$page, $row, $col]] p5=
06 sql     ["insert into \"_mark\" (\"page\", \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\") values (?, ?, ?, ?, ?, ?, ?)", [$page, $row, $col, 0, 1, $marks, $marks]] p5=
07 log     [$id, ["cell", $page, $row, $col], [@1.0.0, @2], [$text, [[0, 1, $marks, $marks]]]] p5=
08 set     ["shown/$page", $row, $col, $text] p5=
09 splice  ["_mark/$page", [$row, $col], [[$row, $col, 0, 1, $marks, $marks]]] p5=
10 touch   ["cells/$page/$col"] p5=
11 commit  ["commit", null] p5=
```

### server/db style

```text
00 sql     ["select \"_id\" from \"$page\" where \"_id\" = ?", [$row]] p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object] ⇒ @2
01 need    [@2.0, "no row: 1000000002"] p5=
02 sql     ["select \"value\" from \"_style\" where \"page\" = ? and \"row\" = ? and \"col\" = ? and \"name\" = ?", [$page, $row, $col, $name]] p5= ⇒ @1
03 begin   ["begin", null] p5=
04 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") values (?, ?, ?, ?, ?) on conflict (\"page\", \"row\", \"col\", \"name\") do update set \"value\" = excluded.\"value\"", [$page, $row, $col, $name, $value]] p5=
05 log     [$id, ["style", $page, $row, $col, $name], @1.0.0, $value] p5=
06 touch   ["_style/$page"] p5=
07 commit  ["commit", null] p5=
```

### server/db meta

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object],[object Object]
01 sql     ["insert into \"_meta\" (\"key\", \"value\") values (?, ?) on conflict (\"key\") do update set \"value\" = excluded.\"value\"", [$key, $value]] p5=
02 touch   ["_meta"] p5=
03 commit  ["commit", null] p5=
```

### server/db import

```text
00 begin   ["begin", null] p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object]
01 sql     ["insert into \"$page\" (\"$names\") values (?)", [$rows]] p5=
02 touch   ["rows/$page"] p5=
03 commit  ["commit", null] p5=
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
00 sql     [$text, [$params]] p5=[object Object],[object Object],[object Object]
```

### server/db apply

```text
00 begin   ["begin", null] p5=[object Object]
01 sql     [$steps, []] p5=
02 schema  ["select m.\"name\", i.\"name\", w.\"value\", k.\"value\", o.\"value\" from \"sqlite_master\" m left join pragma_table_info(m.\"name\") i on i.\"cid\" > 0 left join \"_style\" w on w.\"page\" = m.\"name\" and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = m.\"name\" and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = m.\"name\" and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where m.\"type\" = 'table' and substr(m.\"name\", 1, 1) <> '_' and lower(substr(m.\"name\", 1, 7)) <> 'sqlite_' order by m.\"rowid\", i.\"cid\"", null] p5=
03 commit  ["commit", null] p5=
```

| BUDGET | CHUNK | HEAD | LIMIT | PAGE | ROWS | SWAP |
| --- | --- | --- | --- | --- | --- | --- |
| 10000 | 512 | 2097152 | 8192 | 4096 | 100 | 2048 |

## server/r2

```text
00 when
01 jump
02 hold
03 sync
04 head
05 taken
06 text
07 put
08 dirs
09 move
10 drop
11 purge
12 mirror
13 find
14 free
15 shift
16 pin
17 push
18 pop
19 set
20 show
21 splice
22 scan
23 grep
24 replay
25 say
26 fail
```

### server/r2 sync

```text
00 hold    p5=[object Object]
01 sync    [$quota] p5=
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
01 free    [$name, $parent] p5= ⇒ @1
02 taken   [@1, @1.kind] p5= ⇒ @3
03 when    [@3, "!=", null] p2=5 p5=
04 fail    ["occupied: ", @1] p5=
05 dirs    [@1] p5=
06 put     [[@1, ""], "", {kind: "page", site: $seed}] p5= ⇒ @2
07 mirror  [@2] p5=
08 push    ["undo", {type: "remove", id: @1}, 20] p5=
09 set     ["redo", []] p5=
```

### server/r2 move

```text
00 hold    p5=[object Object],[object Object],[object Object],[object Object]
01 find    [$id] p5= ⇒ @1
02 when    [@1, "!=", null] p2=22 p5=
03 when    [@1.trashed, "!=", true] p2=22 p5=
04 when    [@1.parent, "!=", $dir] p2=20 p5=
05 free    [@1.name, $dir] p5= ⇒ @2
06 taken   [@2, @1.kind] p5= ⇒ @3
07 when    [@3, "!=", null] p2=9 p5=
08 fail    ["occupied: ", @2] p5=
09 dirs    [@2] p5=
10 move    [$id, @2] p5= ⇒ @4
11 when    [@4, "=", 0] p2=15 p5=
12 when    [@1.kind, "!=", "folder"] p2=14 p5=
13 fail    ["missing: ", $id] p5=
14 put     [[@2, "/"], "", {kind: "folder"}] p5=
15 shift   [$id, @2] p5=
16 push    ["undo", {type: "relocate", id: @2, to: $id}, 20] p5=
17 set     ["redo", []] p5=
18 say     {text: "moved", id: @2, name: @1.name, dir: $dir} p5=
19 jump    p5= → 23
20 say     {text: "already there", id: $id, dir: $dir} p5=
21 jump    p5= → 23
22 say     {text: "not found", id: $id} p5=
```

### server/r2 rename

```text
00 hold    p5=[object Object],[object Object],[object Object],[object Object]
01 find    [$id] p5= ⇒ @1
02 when    [@1, "!=", null] p2=21 p5=
03 when    [@1.name, "!=", $name] p2=19 p5=
04 free    [$name, ""] p5= ⇒ @2
05 taken   [@2, @1.kind] p5= ⇒ @3
06 when    [@3, "!=", null] p2=8 p5=
07 fail    ["occupied: ", @2] p5=
08 dirs    [@2] p5=
09 move    [$id, @2] p5= ⇒ @4
10 when    [@4, "=", 0] p2=14 p5=
11 when    [@1.kind, "!=", "folder"] p2=13 p5=
12 fail    ["missing: ", $id] p5=
13 put     [[@2, "/"], "", {kind: "folder"}] p5=
14 shift   [$id, @2] p5=
15 push    ["undo", {type: "relocate", id: @2, to: $id}, 20] p5=
16 set     ["redo", []] p5=
17 say     {text: "renamed", id: @2} p5=
18 jump    p5= → 22
19 say     {text: "renamed", id: $id} p5=
20 jump    p5= → 22
21 say     {text: "not found", id: $id} p5=
```

### server/r2 remove

```text
00 hold    p5=[object Object],[object Object],[object Object]
01 find    [$id] p5= ⇒ @1
02 when    [@1, "!=", null] p2=23 p5=
03 when    [@1.trashed, "=", true] p2=8 p5=
04 drop    [$id] p5=
05 purge   [$id] p5=
06 say     {text: "deleted", id: $id, name: @1.name} p5=
07 jump    p5= → 24
08 free    [@1.name, [".trash", "/", @1.parent]] p5= ⇒ @2
09 taken   [@2, @1.kind] p5= ⇒ @3
10 when    [@3, "!=", null] p2=12 p5=
11 fail    ["occupied: ", @2] p5=
12 dirs    [@2] p5=
13 move    [$id, @2] p5= ⇒ @4
14 when    [@4, "=", 0] p2=18 p5=
15 when    [@1.kind, "!=", "folder"] p2=17 p5=
16 fail    ["missing: ", $id] p5=
17 put     [[@2, "/"], "", {kind: "folder"}] p5=
18 shift   [$id, @2] p5=
19 push    ["undo", {type: "relocate", id: @2, to: $id}, 20] p5=
20 set     ["redo", []] p5=
21 say     {text: "trashed", id: @2, name: @1.name} p5=
22 jump    p5= → 24
23 say     {text: "not found", id: $id} p5=
```

### server/r2 restore

```text
00 hold    p5=[object Object],[object Object],[object Object]
01 find    [$id] p5= ⇒ @1
02 when    [@1, "!=", null] p2=19 p5=
03 when    [@1.trashed, "=", true] p2=19 p5=
04 free    [@1.name, @1.parent] p5= ⇒ @2
05 taken   [@2, @1.kind] p5= ⇒ @3
06 when    [@3, "!=", null] p2=8 p5=
07 fail    ["occupied: ", @2] p5=
08 dirs    [@2] p5=
09 move    [$id, @2] p5= ⇒ @4
10 when    [@4, "=", 0] p2=14 p5=
11 when    [@1.kind, "!=", "folder"] p2=13 p5=
12 fail    ["missing: ", $id] p5=
13 put     [[@2, "/"], "", {kind: "folder"}] p5=
14 shift   [$id, @2] p5=
15 push    ["undo", {type: "relocate", id: @2, to: $id}, 20] p5=
16 set     ["redo", []] p5=
17 say     {text: "restored", id: @2, name: @1.name} p5=
18 jump    p5= → 20
19 say     {text: "not found", id: $id} p5=
```

### server/r2 relocate

```text
00 hold    p5=[object Object],[object Object],[object Object],[object Object]
01 find    [$id] p5= ⇒ @1
02 when    [@1, "!=", null] p2=17 p5=
03 taken   [$to, @1.kind] p5= ⇒ @3
04 when    [@3, "!=", null] p2=6 p5=
05 fail    ["occupied: ", $to] p5=
06 dirs    [$to] p5=
07 move    [$id, $to] p5= ⇒ @4
08 when    [@4, "=", 0] p2=12 p5=
09 when    [@1.kind, "!=", "folder"] p2=11 p5=
10 fail    ["missing: ", $id] p5=
11 put     [[$to, "/"], "", {kind: "folder"}] p5=
12 shift   [$id, $to] p5=
13 push    ["undo", {type: "relocate", id: $to, to: $id}, 20] p5=
14 set     ["redo", []] p5=
15 say     {text: "moved", id: $to} p5=
16 jump    p5= → 18
17 say     {text: "not found", id: $id} p5=
```

### server/r2 empty

```text
00 hold    p5=
01 drop    [".trash"] p5=
02 purge   [".trash"] p5= ⇒ @1
03 say     {text: "emptied", count: @1} p5=
```

### server/r2 pin

```text
00 hold    p5=[object Object],[object Object],[object Object]
01 find    [$id] p5= ⇒ @1
02 when    [@1, "!=", null] p2=8 p5=
03 pin     [$id] p5= ⇒ @2
04 push    ["undo", {type: "pin", id: $id}, 20] p5=
05 set     ["redo", []] p5=
06 say     {text: "pinned", id: $id, isPinned: @2} p5=
07 jump    p5= → 09
08 say     {text: "not found", id: $id} p5=
```

### server/r2 undo

```text
00 hold    p5=
01 pop     ["undo"] p5= ⇒ @1
02 when    [@1, "!=", null] p2=5 p5=
03 replay  [@1, "redo"] p5=
04 jump    p5= → 06
05 say     {text: "nothing to undo"} p5=
```

### server/r2 redo

```text
00 hold    p5=
01 pop     ["redo"] p5= ⇒ @1
02 when    [@1, "!=", null] p2=5 p5=
03 replay  [@1, "undo"] p5=
04 jump    p5= → 06
05 say     {text: "nothing to redo"} p5=
```

### server/r2 read

```text
00 text    [$path, 1048576] p5=[object Object],[object Object],[object Object],[object Object] ⇒ @1
01 when    [@1, "!=", null] p2=8 p5=
02 when    [@1.isBinary, "=", false] p2=6 p5=
03 show    [@1.text, 1048576, false] p5= ⇒ @2
04 say     {path: $path, size: @1.size, etag: @1.etag, truncated: @2.truncated, content: @2.content} p5=
05 jump    p5= → 09
06 say     {error: "binary_file", path: $path, size: @1.size} p5=
07 jump    p5= → 09
08 say     {error: "not_found", path: $path} p5=
```

### server/r2 write

```text
00 hold    p5=[object Object],[object Object],[object Object],[object Object],[object Object],[object Object]
01 find    [$path] p5= ⇒ @1
02 when    [@1.kind, "!=", "folder"] p2=15 p5=
03 head    [$path] p5= ⇒ @3
04 when    [@3, "!=", null] p2=8 p5=
05 when    [@3.5, "!=", $etag] p2=8 p5=
06 say     {error: "etag_mismatch", etag: @3.5} p5=
07 jump    p5= → 16
08 put     [$path, $content, {kind: @3.3, site: @3.4, type: "text/plain;charset=utf-8"}] p5= ⇒ @4
09 mirror  [@4] p5=
10 when    [@3, "=", null] p2=13 p5=
11 say     {path: $path, etag: @4.5, size: @4.1, created: true} p5=
12 jump    p5= → 16
13 say     {path: $path, etag: @4.5, size: @4.1, created: false} p5=
14 jump    p5= → 16
15 say     {error: "invalid_path", path: $path} p5=
```

### server/r2 edit

```text
00 hold    p5=[object Object],[object Object],[object Object],[object Object],[object Object]
01 text    [$path, null] p5= ⇒ @1
02 when    [@1, "!=", null] p2=18 p5=
03 when    [@1.isBinary, "=", false] p2=16 p5=
04 splice  [@1.text, $old_string, $new_string] p5= ⇒ @2
05 when    [@2.count, ">", 0] p2=12 p5=
06 when    [@2.count, "=", 1] p2=14 p5=
07 head    [$path] p5= ⇒ @3
08 put     [$path, @2.text, {kind: @3.3, site: @3.4, type: "text/plain;charset=utf-8"}] p5= ⇒ @4
09 mirror  [@4] p5=
10 say     {path: $path, etag: @4.5, size: @4.1, diff: @2.diff} p5=
11 jump    p5= → 19
12 say     {error: "string_not_found", path: $path} p5=
13 jump    p5= → 19
14 say     {error: "multiple_matches", count: @2.count} p5=
15 jump    p5= → 19
16 say     {error: "binary_file", path: $path, size: @1.size} p5=
17 jump    p5= → 19
18 say     {error: "not_found", path: $path} p5=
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
02 say     {pattern: $pattern, count: @1.0, matches: @1.1} p5=
03 jump    p5= → 05
04 say     {error: "invalid_regex", pattern: $pattern} p5=
```

## server/ui

```text
00 set
01 del
02 say
03 fail
04 undo
05 redo
```
