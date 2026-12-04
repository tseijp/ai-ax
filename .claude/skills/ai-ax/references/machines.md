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
```

## server/db

```text
00 pull
01 open
02 begin
03 commit
04 sql
05 batch
06 read
07 view
08 refresh
09 drop
10 fill
11 note
12 undo
13 redo
14 forget
15 push
16 merge
17 stat
18 unless
19 if
20 jump
21 say
22 fail
23 fetch
24 mirror
```

### server/db open

```text
00 pull
01 open
02 sql     ["pragma journal_mode = memory", [], {}]
03 sql     ["pragma temp_store = memory", [], {}]
04 sql     ["pragma max_page_count = 8192", [], {}]
05 sql     ["create table if not exists \"_style\" (\"page\" text collate nocase not null, \"row\" integer not null, \"col\" text collate nocase not null, \"name\" text not null, \"value\" text not null, primary key (\"page\", \"row\", \"col\", \"name\")) without rowid", [], {}]
06 sql     ["create table if not exists \"_mark\" (\"page\" text collate nocase not null, \"row\" integer not null, \"col\" text collate nocase not null, \"start\" integer not null, \"name\" text not null, \"stop\" integer not null, \"value\" text not null, primary key (\"page\", \"row\", \"col\", \"start\", \"name\")) without rowid", [], {}]
07 sql     ["create table if not exists \"_meta\" (\"key\" text not null, \"value\" text not null, primary key (\"key\")) without rowid", [], {}]
08 drop    ["window"]
09 view    [["pages"], "select \"name\" from \"sqlite_master\" where \"type\" = 'table' and substr(\"name\", 1, 1) <> '_' and \"name\" not like 'sqlite_%' order by \"rowid\"", [], [], {}, null]
10 view    [["meta"], "select \"key\", \"value\" from \"_meta\" order by \"key\"", [], [], {}, null]
11 refresh
12 forget
```

### server/db save

```text
00 stat
01 if      [acc.dirty, ">", 0] → 10
02 if      [acc.base, ">", 512] → 05
03 if      [acc.next, ">=", 512] → 07
04 if      [$light, "=", false] → 09
05 merge
06 jump    → 10
07 push
08 jump    → 10
09 fail    "store full"
10 stat
```

### server/db window

```text
00 if      [$isFirst, "=", true] → 03
01 sql     ["select i.\"name\" from pragma_table_info(?) i left join \"_style\" k on k.\"page\" = ? and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = ? and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where i.\"cid\" > 0 and coalesce(k.\"value\", 'text') <> 'hidden' order by coalesce(cast(o.\"value\" as real), i.\"cid\"), i.\"cid\" limit ?", [$page, $page, $page, $first], {}] ⇒ @1
02 jump    → 04
03 sql     ["select \"value\" from json_each(?)", [$cols], {}] ⇒ @1
04 if      [$isSorted, "=", false] → 09
05 view    [[$id, "/rows"], "select \"_id\"\"$picks\" from \"$page\" where \"_id\" >= ? and (? or \"$col\" is ?) and (? is null or exists (select 1 from (select ? as \"_v\") q where 0\"$finds\")) order by \"_id\" limit ?", [$top, $isAll, $value, $find, $find, $size], [["window"], ["id:", $id], ["page:", $page]], {page: $page, col: $col, by: $by, picks: [@1.*.0, ", #"], finds: [$scan, " or instr(lower(#), q.\"_v\") > 0"]}, [["_id"], @1.*.0]]
06 view    [[$id, "/styles"], "select \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and (\"row\" = 0 or \"row\" in (select \"_id\" from \"$page\" where \"_id\" >= ? and (? or \"$col\" is ?) and (? is null or exists (select 1 from (select ? as \"_v\") q where 0\"$finds\")) order by \"_id\" limit ?))", [$page, $top, $isAll, $value, $find, $find, $size], [["window"], ["id:", $id], ["page:", $page]], {page: $page, col: $col, by: $by, picks: [@1.*.0, ", #"], finds: [$scan, " or instr(lower(#), q.\"_v\") > 0"]}, null]
07 view    [[$id, "/marks"], "select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" in (select \"_id\" from \"$page\" where \"_id\" >= ? and (? or \"$col\" is ?) and (? is null or exists (select 1 from (select ? as \"_v\") q where 0\"$finds\")) order by \"_id\" limit ?)", [$page, $top, $isAll, $value, $find, $find, $size], [["window"], ["id:", $id], ["page:", $page]], {page: $page, col: $col, by: $by, picks: [@1.*.0, ", #"], finds: [$scan, " or instr(lower(#), q.\"_v\") > 0"]}, null]
08 jump    → 12
09 view    [[$id, "/rows"], "select \"_id\"\"$picks\" from \"$page\" where (? or \"$col\" is ?) and (? is null or exists (select 1 from (select ? as \"_v\") q where 0\"$finds\")) order by case when ? then null else case when ? then cast(\"$by\" as real) else \"$by\" end end asc, case when ? then case when ? then cast(\"$by\" as real) else \"$by\" end end desc, \"_id\" limit ? offset ?", [$isAll, $value, $find, $find, $desc, $num, $desc, $num, $size, $skip], [["window"], ["id:", $id], ["page:", $page]], {page: $page, col: $col, by: $by, picks: [@1.*.0, ", #"], finds: [$scan, " or instr(lower(#), q.\"_v\") > 0"]}, [["_id"], @1.*.0]]
10 view    [[$id, "/styles"], "select \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ? and (\"row\" = 0 or \"row\" in (select \"_id\" from \"$page\" where (? or \"$col\" is ?) and (? is null or exists (select 1 from (select ? as \"_v\") q where 0\"$finds\")) order by case when ? then null else case when ? then cast(\"$by\" as real) else \"$by\" end end asc, case when ? then case when ? then cast(\"$by\" as real) else \"$by\" end end desc, \"_id\" limit ? offset ?))", [$page, $isAll, $value, $find, $find, $desc, $num, $desc, $num, $size, $skip], [["window"], ["id:", $id], ["page:", $page]], {page: $page, col: $col, by: $by, picks: [@1.*.0, ", #"], finds: [$scan, " or instr(lower(#), q.\"_v\") > 0"]}, null]
11 view    [[$id, "/marks"], "select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\" where \"page\" = ? and \"row\" in (select \"_id\" from \"$page\" where (? or \"$col\" is ?) and (? is null or exists (select 1 from (select ? as \"_v\") q where 0\"$finds\")) order by case when ? then null else case when ? then cast(\"$by\" as real) else \"$by\" end end asc, case when ? then case when ? then cast(\"$by\" as real) else \"$by\" end end desc, \"_id\" limit ? offset ?)", [$page, $isAll, $value, $find, $find, $desc, $num, $desc, $num, $size, $skip], [["window"], ["id:", $id], ["page:", $page]], {page: $page, col: $col, by: $by, picks: [@1.*.0, ", #"], finds: [$scan, " or instr(lower(#), q.\"_v\") > 0"]}, null]
12 view    [[$id, "/cols"], "select i.\"name\", coalesce(w.\"value\", ?), coalesce(k.\"value\", 'text') from pragma_table_info(?) i left join \"_style\" w on w.\"page\" = ? and w.\"row\" = 0 and w.\"col\" = i.\"name\" and w.\"name\" = 'width' left join \"_style\" k on k.\"page\" = ? and k.\"row\" = 0 and k.\"col\" = i.\"name\" and k.\"name\" = 'kind' left join \"_style\" o on o.\"page\" = ? and o.\"row\" = 0 and o.\"col\" = i.\"name\" and o.\"name\" = 'order' where i.\"cid\" > 0 order by coalesce(cast(o.\"value\" as real), i.\"cid\"), i.\"cid\"", ["4", $page, $page, $page, $page], [["window"], ["id:", $id], ["page:", $page]], {}, null]
13 view    [[$id, "/last"], "select max(\"_id\") from \"$page\"", [], [["window"], ["id:", $id], ["page:", $page]], {page: $page, col: $col, by: $by, picks: [@1.*.0, ", #"], finds: [$scan, " or instr(lower(#), q.\"_v\") > 0"]}, null]
14 view    [[$id, "/page"], "select ?", [$page], [["window"], ["id:", $id], ["page:", $page]], {}, null]
```

### server/db verify

```text
00 fetch
01 sql     ["pragma integrity_check", [], {}]
```

### server/db publish

```text
00 fetch
01 mirror
```

### server/db sql

```text
00 read    $text p1=100 p2=10000
```

### server/db exec

```text
00 begin
01 read    $text p1=100 p2=10000 p5=1
02 sql     ["delete from \"_style\" where \"page\" not in (select \"name\" from \"sqlite_master\" where \"type\" = 'table')", [], {}]
03 sql     ["delete from \"_mark\" where \"page\" not in (select \"name\" from \"sqlite_master\" where \"type\" = 'table')", [], {}]
04 commit
05 drop    ["window"]
06 refresh
07 forget
```

### server/db query

```text
00 sql     [$text, $params, $names]
```

### server/db apply

```text
00 begin
01 batch   $steps
02 commit
03 refresh
```

### server/db leave

```text
00 drop    ["id:", $id]
```

### server/db undo

```text
00 undo    $id
```

### server/db redo

```text
00 redo    $id
```

### server/db page.add

```text
00 sql     ["create table \"$page\" (\"_id\" integer primary key autoincrement)", [], {page: $page}]
01 refresh
```

### server/db page.del

```text
00 begin
01 sql     ["drop table \"$page\"", [], {page: $page}]
02 sql     ["delete from \"_style\" where \"_style\".\"page\" = ?", [$page], {}]
03 sql     ["delete from \"_mark\" where \"_mark\".\"page\" = ?", [$page], {}]
04 commit
05 drop    ["page:", $page]
06 refresh
07 forget
```

### server/db page.name

```text
00 begin
01 sql     ["alter table \"$page\" rename to \"$name\"", [], {page: $page, name: $name}]
02 sql     ["update \"_style\" set \"page\" = ? where \"page\" = ?", [$name, $page], {}]
03 sql     ["update \"_mark\" set \"page\" = ? where \"page\" = ?", [$name, $page], {}]
04 commit
05 drop    ["page:", $page]
06 refresh
07 forget
```

### server/db page.copy

```text
00 sql     ["select \"name\" from pragma_table_info(?) where \"cid\" > 0 order by \"cid\"", [$page], {}] ⇒ @1
01 begin
02 sql     ["create table \"$name\" (\"_id\" integer primary key autoincrement\"$defs\")", [], {name: $name, defs: [@1.*.0, ", # text"]}]
03 sql     ["insert into \"$name\" select * from \"$page\"", [], {page: $page, name: $name}]
04 sql     ["insert into \"_style\" select ?, \"row\", \"col\", \"name\", \"value\" from \"_style\" where \"page\" = ?", [$name, $page], {}]
05 sql     ["insert into \"_mark\" select ?, \"row\", \"col\", \"start\", \"name\", \"stop\", \"value\" from \"_mark\" where \"page\" = ?", [$name, $page], {}]
06 commit
07 refresh
```

### server/db col.add

```text
00 begin
01 sql     ["alter table \"$page\" add column \"$col\" text", [], {page: $page, col: $col}]
02 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") select ?, 0, ?, 'order', max(cast(\"value\" as real)) + 1 from \"_style\" where \"page\" = ? and \"row\" = 0 and \"name\" = 'order' having count(*) > 0", [$page, $col, $page], {}]
03 if      [$before, "!=", ""] → 06
04 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") select ?, 0, i.\"name\", 'order', i.\"cid\" from pragma_table_info(?) i where i.\"cid\" > 0 on conflict do nothing", [$page, $page], {}]
05 sql     ["update \"_style\" set \"value\" = (select (coalesce((select max(cast(s.\"value\" as real)) from \"_style\" s where s.\"page\" = ? and s.\"row\" = 0 and s.\"name\" = 'order' and cast(s.\"value\" as real) < b.\"o\"), b.\"o\" - 1) + b.\"o\") / 2 from (select cast(\"value\" as real) as \"o\" from \"_style\" where \"page\" = ? and \"row\" = 0 and \"name\" = 'order' and \"col\" = ?) b) where \"page\" = ? and \"row\" = 0 and \"name\" = 'order' and \"col\" = ? and exists (select 1 from \"_style\" where \"page\" = ? and \"row\" = 0 and \"name\" = 'order' and \"col\" = ?)", [$page, $page, $before, $page, $col, $page, $before], {}]
06 commit
07 refresh
```

### server/db col.del

```text
00 begin
01 sql     ["alter table \"$page\" drop column \"$col\"", [], {page: $page, col: $col}]
02 sql     ["delete from \"_style\" where (\"_style\".\"page\" = ? and \"_style\".\"col\" = ?)", [$page, $col], {}]
03 sql     ["delete from \"_mark\" where (\"_mark\".\"page\" = ? and \"_mark\".\"col\" = ?)", [$page, $col], {}]
04 commit
05 drop    ["page:", $page]
06 refresh
07 forget
```

### server/db col.name

```text
00 if      [$col, "!=", $name] → 09
01 begin
02 sql     ["alter table \"$page\" rename column \"$col\" to \"$name\"", [], {page: $page, col: $col, name: $name}]
03 sql     ["update \"_style\" set \"col\" = ? where \"page\" = ? and \"col\" = ?", [$name, $page, $col], {}]
04 sql     ["update \"_mark\" set \"col\" = ? where \"page\" = ? and \"col\" = ?", [$name, $page, $col], {}]
05 commit
06 drop    ["page:", $page]
07 refresh
08 forget
```

### server/db col.clear

```text
00 begin
01 sql     ["update \"$page\" set \"$col\" = null", [], {page: $page, col: $col}]
02 sql     ["delete from \"_mark\" where (\"_mark\".\"page\" = ? and \"_mark\".\"col\" = ?)", [$page, $col], {}]
03 commit
04 refresh
05 forget
```

### server/db row.add

```text
00 if      [$at, "=", 0] → 08
01 sql     ["select \"name\" from pragma_table_info(?) where \"cid\" > 0 order by \"cid\"", [$page], {}] ⇒ @1
02 sql     ["insert into \"$page\" default values returning \"_id\"", [], {page: $page}] ⇒ @2
03 fill    [["row", $page, @2.0.0], "select 1 where 0", [], {}]
04 note    [["row", $page, @2.0.0], "select json_object('_id', \"_id\"\"$pairs\") from \"$page\" where \"_id\" = ?", [@2.0.0], {page: $page, pairs: [@1.*.0, ", %, #"]}, $id]
05 refresh
06 say     @2
07 jump    → 20
08 begin
09 sql     ["update \"$page\" set \"_id\" = -(\"_id\" + 1) where \"_id\" >= ?", [$at], {page: $page}]
10 sql     ["update \"$page\" set \"_id\" = -\"_id\" where \"_id\" < 0", [], {page: $page}]
11 sql     ["insert into \"$page\" (\"_id\") values (?)", [$at], {page: $page}]
12 sql     ["update \"_style\" set \"row\" = -(\"row\" + 1) where \"page\" = ? and \"row\" >= ?", [$page, $at], {}]
13 sql     ["update \"_style\" set \"row\" = -\"row\" where \"page\" = ? and \"row\" < 0", [$page], {}]
14 sql     ["update \"_mark\" set \"row\" = -(\"row\" + 1) where \"page\" = ? and \"row\" >= ?", [$page, $at], {}]
15 sql     ["update \"_mark\" set \"row\" = -\"row\" where \"page\" = ? and \"row\" < 0", [$page], {}]
16 commit
17 refresh
18 forget
19 say     [[$at]]
```

### server/db row.del

```text
00 sql     ["select \"name\" from pragma_table_info(?) where \"cid\" > 0 order by \"cid\"", [$page], {}] ⇒ @1
01 fill    [["row", $page, $row], "select json_object('_id', \"_id\"\"$pairs\") from \"$page\" where \"_id\" = ?", [$row], {page: $page, pairs: [@1.*.0, ", %, #"]}]
02 begin
03 sql     ["delete from \"$page\" where \"_id\" = ?", [$row], {page: $page}]
04 sql     ["delete from \"_style\" where (\"_style\".\"page\" = ? and \"_style\".\"row\" = ?)", [$page, $row], {}]
05 sql     ["delete from \"_mark\" where (\"_mark\".\"page\" = ? and \"_mark\".\"row\" = ?)", [$page, $row], {}]
06 commit
07 note    [["row", $page, $row], "select json_object('_id', \"_id\"\"$pairs\") from \"$page\" where \"_id\" = ?", [$row], {page: $page, pairs: [@1.*.0, ", %, #"]}, $id]
08 refresh
```

### server/db row.clear

```text
00 sql     ["select \"name\" from pragma_table_info(?) where \"cid\" > 0 order by \"cid\"", [$page], {}] ⇒ @1
01 begin
02 sql     ["update \"$page\" set \"_id\" = \"_id\"\"$sets\" where \"_id\" = ? and (0\"$some\")", [$row], {page: $page, sets: [@1.*.0, ", # = null"], some: [@1.*.0, " or # is not null"]}]
03 sql     ["delete from \"_mark\" where (\"_mark\".\"page\" = ? and \"_mark\".\"row\" = ?)", [$page, $row], {}]
04 commit
05 refresh
06 forget
```

### server/db cell

```text
00 sql     ["select 1 where exists (select 1 from \"$page\" where \"_id\" = ?) and exists (select 1 from pragma_table_info(?) where \"name\" = ? collate nocase)", [$row, $page, $col], {page: $page}]
01 unless  → 10
02 fill    [["cell", $page, $row, $col], "select p.\"$col\", m.\"start\", m.\"stop\", m.\"name\", m.\"value\" from \"$page\" p left join \"_mark\" m on m.\"page\" = ? and m.\"row\" = p.\"_id\" and m.\"col\" = ? where p.\"_id\" = ? order by m.\"start\", m.\"name\"", [$page, $col, $row], {page: $page, col: $col}]
03 begin
04 sql     ["update \"$page\" set \"$col\" = ? where \"_id\" = ? and \"$col\" is not ?", [$text, $row, $text], {page: $page, col: $col}]
05 sql     ["delete from \"_mark\" where ((\"_mark\".\"page\" = ? and \"_mark\".\"row\" = ?) and \"_mark\".\"col\" = ?)", [$page, $row, $col], {}]
06 sql     ["insert into \"_mark\" (\"page\", \"row\", \"col\", \"start\", \"name\", \"stop\", \"value\") select ?, ?, ?, j.\"value\" ->> 0, j.\"value\" ->> 2, min(j.\"value\" ->> 1, length(?)), j.\"value\" ->> 3 from json_each(?) j where j.\"value\" ->> 0 < min(j.\"value\" ->> 1, length(?)) and exists (select 1 from \"$page\" where \"_id\" = ?)", [$page, $row, $col, $text, $marks, $text, $row], {page: $page}]
07 commit
08 note    [["cell", $page, $row, $col], "select p.\"$col\", m.\"start\", m.\"stop\", m.\"name\", m.\"value\" from \"$page\" p left join \"_mark\" m on m.\"page\" = ? and m.\"row\" = p.\"_id\" and m.\"col\" = ? where p.\"_id\" = ? order by m.\"start\", m.\"name\"", [$page, $col, $row], {page: $page, col: $col}, $id]
09 refresh
```

### server/db style

```text
00 sql     ["select 1 where (? = 0 or exists (select 1 from \"$page\" where \"_id\" = ?)) and exists (select 1 from pragma_table_info(?) where \"name\" = ? collate nocase)", [$row, $row, $page, $col], {page: $page}]
01 unless  → 09
02 fill    [["style", $page, $row, $col, $name], "select \"value\" from \"_style\" where (\"_style\".\"page\" = ? and \"_style\".\"row\" = ? and \"_style\".\"col\" = ? and \"_style\".\"name\" = ?)", [$page, $row, $col, $name], {}]
03 if      [$value, "!=", null] → 06
04 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") values (?, ?, ?, ?, ?) on conflict (\"page\", \"row\", \"col\", \"name\") do update set \"value\" = excluded.\"value\"", [$page, $row, $col, $name, $value], {}]
05 jump    → 07
06 sql     ["delete from \"_style\" where ((\"_style\".\"page\" = ? and \"_style\".\"row\" = ?) and \"_style\".\"col\" = ? and \"_style\".\"name\" = ?)", [$page, $row, $col, $name], {}]
07 note    [["style", $page, $row, $col, $name], "select \"value\" from \"_style\" where (\"_style\".\"page\" = ? and \"_style\".\"row\" = ? and \"_style\".\"col\" = ? and \"_style\".\"name\" = ?)", [$page, $row, $col, $name], {}, $id]
08 refresh
```

### server/db meta

```text
00 if      [$value, "!=", null] → 03
01 sql     ["insert into \"_meta\" (\"key\", \"value\") values (?, ?) on conflict (\"key\") do update set \"value\" = excluded.\"value\"", [$key, $value], {}]
02 jump    → 04
03 sql     ["delete from \"_meta\" where \"key\" = ?", [$key], {}]
04 refresh
```

### server/db import

```text
00 begin
01 sql     ["create table if not exists \"$page\" (\"_id\" integer primary key autoincrement\"$defs\")", [], {page: $page, defs: [$names, ", # text"]}]
02 sql     ["insert into \"$page\" (\"_id\"\"$cols\") select null\"$picks\" from json_each(?) j", [$rows], {page: $page, cols: [$names, ", #"], picks: [$names, ", j.\"value\" ->> @"]}]
03 commit
04 refresh
```

### server/db absorb

```text
00 sql     ["select 1 where (select count(*) from pragma_table_info(?) i join json_each(?) j on j.\"value\" = i.\"name\" where i.\"cid\" > 0) = json_array_length(?)", [$page, $names, $names], {}]
01 unless  → 07
02 begin
03 sql     ["insert into \"$page\" (\"_id\"\"$cols\") select null\"$picks\" from json_each(?) j", [$rows], {page: $page, cols: [$names, ", #"], picks: [$names, ", j.\"value\" ->> @"]}]
04 commit
05 refresh
06 say     true
```

### server/db echo.cell

```text
00 begin
01 sql     ["update \"$page\" set \"$col\" = ? where \"_id\" = ? and \"$col\" is not ?", [$text, $row, $text], {page: $page, col: $col}]
02 sql     ["delete from \"_mark\" where ((\"_mark\".\"page\" = ? and \"_mark\".\"row\" = ?) and \"_mark\".\"col\" = ?)", [$page, $row, $col], {}]
03 sql     ["insert into \"_mark\" (\"page\", \"row\", \"col\", \"start\", \"name\", \"stop\", \"value\") select ?, ?, ?, j.\"value\" ->> 0, j.\"value\" ->> 2, min(j.\"value\" ->> 1, length(?)), j.\"value\" ->> 3 from json_each(?) j where j.\"value\" ->> 0 < min(j.\"value\" ->> 1, length(?)) and exists (select 1 from \"$page\" where \"_id\" = ?)", [$page, $row, $col, $text, $marks, $text, $row], {page: $page}]
04 commit
05 refresh
```

### server/db echo.style

```text
00 if      [$value, "!=", null] → 03
01 sql     ["insert into \"_style\" (\"page\", \"row\", \"col\", \"name\", \"value\") values (?, ?, ?, ?, ?) on conflict (\"page\", \"row\", \"col\", \"name\") do update set \"value\" = excluded.\"value\"", [$page, $row, $col, $name, $value], {}]
02 jump    → 04
03 sql     ["delete from \"_style\" where ((\"_style\".\"page\" = ? and \"_style\".\"row\" = ?) and \"_style\".\"col\" = ? and \"_style\".\"name\" = ?)", [$page, $row, $col, $name], {}]
04 refresh
```

### server/db echo.row

```text
00 begin
01 sql     ["delete from \"$page\" where \"_id\" = ?", [$row], {page: $page}]
02 sql     ["delete from \"_style\" where (\"_style\".\"page\" = ? and \"_style\".\"row\" = ?)", [$page, $row], {}]
03 sql     ["delete from \"_mark\" where (\"_mark\".\"page\" = ? and \"_mark\".\"row\" = ?)", [$page, $row], {}]
04 if      [$isAlive, "=", true] → 06
05 sql     ["insert into \"$page\" (\"_id\"\"$cols\") select ?\"$picks\" from (select ? as \"_v\") j", [$row, $values], {page: $page, cols: [$names, ", #"], picks: [$names, ", j.\"_v\" ->> @"]}]
06 commit
07 refresh
```

| BUDGET | CHUNK | HEAD | LIMIT | PAGE | ROWS | SWAP |
| --- | --- | --- | --- | --- | --- | --- |
| 10000 | 512 | 2097152 | 8192 | 4096 | 100 | 2048 |

## server/r2

```text
00 list
01 head
02 taken
03 text
04 put
05 move
06 drop
07 dirs
08 purge
09 mirror
10 usage
11 find
12 free
13 shift
14 pin
15 push
16 pop
17 set
18 show
19 splice
20 scan
21 grep
22 unless
23 if
24 jump
25 say
26 fail
```

### server/r2 sync

```text
00 list    [""] ⇒ @1
01 mirror  [@1, true]
02 usage   [@1]
```

### server/r2 mirror

```text
00 if      [$path, "!=", ""] → 03
01 head    [$path]
02 mirror  [acc, false]
```

### server/r2 create

```text
00 free    [$base, $parent] ⇒ @1
01 dirs    [@1]
02 taken   [@1]
03 unless  → 05
04 fail    ["occupied: ", @1]
05 if      [$isFolder, "=", true] → 08
06 put     [[@1, "/"], "", {kind: $kind}]
07 jump    → 09
08 put     [@1, "", {kind: $kind, site: $site}]
09 mirror  [acc, false] ⇒ @2
10 push    [$into, {type: "remove", id: @1}, 20]
11 if      [$isFresh, "=", true] → 13
12 set     ["redo", []]
13 say     @2
```

### server/r2 move

```text
00 find    [$id] ⇒ @1
01 unless  → 23
02 if      [@1.trashed, "!=", true] → 23
03 if      [@1.parent, "!=", $dir] → 19
04 if      [$isInside, "=", false] → 21
05 free    [@1.name, $dir] ⇒ @2
06 dirs    [@2]
07 taken   [@2]
08 unless  → 10
09 fail    ["occupied: ", @2]
10 move    [$id, @2]
11 if      [acc, "=", 0] → 13
12 fail    ["missing: ", $id]
13 shift   [$id, @2]
14 push    [$into, {type: "relocate", id: @2, to: $id}, 20]
15 if      [$isFresh, "=", true] → 17
16 set     ["redo", []]
17 say     {text: "moved", id: @2, name: @1.name, dir: $dir}
18 jump    → 24
19 say     {text: "already there", id: $id, dir: $dir}
20 jump    → 24
21 say     {text: "cannot move into itself", id: $id}
22 jump    → 24
23 say     {text: "not found", id: $id}
```

### server/r2 rename

```text
00 find    [$id] ⇒ @1
01 unless  → 20
02 if      [$name, "!=", ""] → 18
03 if      [$name, "!=", @1.name] → 18
04 free    [$name, $dir] ⇒ @2
05 dirs    [@2]
06 taken   [@2]
07 unless  → 09
08 fail    ["occupied: ", @2]
09 move    [$id, @2]
10 if      [acc, "=", 0] → 12
11 fail    ["missing: ", $id]
12 shift   [$id, @2]
13 push    [$into, {type: "relocate", id: @2, to: $id}, 20]
14 if      [$isFresh, "=", true] → 16
15 set     ["redo", []]
16 say     {text: "renamed", id: @2}
17 jump    → 21
18 say     {text: "renamed", id: $id}
19 jump    → 21
20 say     {text: "not found", id: $id}
```

### server/r2 remove

```text
00 find    [$id] ⇒ @1
01 unless  → 21
02 if      [@1.trashed, "=", true] → 07
03 drop    [$id]
04 purge   [$id]
05 say     {text: "deleted", id: $id, name: @1.name}
06 jump    → 22
07 free    [@1.name, [".trash", "/", @1.parent]] ⇒ @2
08 dirs    [@2]
09 taken   [@2]
10 unless  → 12
11 fail    ["occupied: ", @2]
12 move    [$id, @2]
13 if      [acc, "=", 0] → 15
14 fail    ["missing: ", $id]
15 shift   [$id, @2]
16 push    [$into, {type: "relocate", id: @2, to: $id}, 20]
17 if      [$isFresh, "=", true] → 19
18 set     ["redo", []]
19 say     {text: "trashed", id: @2, name: @1.name}
20 jump    → 22
21 say     {text: "not found", id: $id}
```

### server/r2 restore

```text
00 find    [$id] ⇒ @1
01 unless  → 17
02 if      [@1.trashed, "=", true] → 17
03 free    [@1.name, @1.parent] ⇒ @2
04 dirs    [@2]
05 taken   [@2]
06 unless  → 08
07 fail    ["occupied: ", @2]
08 move    [$id, @2]
09 if      [acc, "=", 0] → 11
10 fail    ["missing: ", $id]
11 shift   [$id, @2]
12 push    [$into, {type: "relocate", id: @2, to: $id}, 20]
13 if      [$isFresh, "=", true] → 15
14 set     ["redo", []]
15 say     {text: "restored", id: @2, name: @1.name}
16 jump    → 18
17 say     {text: "not found", id: $id}
```

### server/r2 relocate

```text
00 find    [$id] ⇒ @1
01 unless  → 15
02 dirs    [$to]
03 taken   [$to]
04 unless  → 06
05 fail    ["occupied: ", $to]
06 move    [$id, $to]
07 if      [acc, "=", 0] → 09
08 fail    ["missing: ", $id]
09 shift   [$id, $to]
10 push    [$into, {type: "relocate", id: $to, to: $id}, 20]
11 if      [$isFresh, "=", true] → 13
12 set     ["redo", []]
13 say     {text: "moved", id: $to}
14 jump    → 16
15 say     {text: "not found", id: $id}
```

### server/r2 empty

```text
00 drop    [".trash"]
01 purge   [".trash"]
02 say     {text: "emptied", count: acc}
```

### server/r2 pin

```text
00 find    [$id] ⇒ @1
01 unless  → 08
02 pin     [$id] ⇒ @2
03 push    [$into, {type: "pin", id: $id}, 20]
04 if      [$isFresh, "=", true] → 06
05 set     ["redo", []]
06 say     {text: "pinned", id: $id, isPinned: @2}
07 jump    → 09
08 say     {text: "not found", id: $id}
```

### server/r2 undo

```text
00 pop     ["undo"]
01 unless  → 04
02 say     {replay: acc, into: "redo"}
03 jump    → 05
04 say     {text: "nothing to undo"}
```

### server/r2 redo

```text
00 pop     ["redo"]
01 unless  → 04
02 say     {replay: acc, into: "undo"}
03 jump    → 05
04 say     {text: "nothing to redo"}
```

### server/r2 read

```text
00 if      [$path, "!=", ""] → 09
01 text    [$path] ⇒ @1
02 unless  → 11
03 if      [@1.isBinary, "=", false] → 07
04 show    [@1.text, $max, $raw] ⇒ @2
05 say     {path: $path, size: @1.size, etag: @1.etag, truncated: @2.truncated, content: @2.content}
06 jump    → 12
07 say     {error: "binary_file", path: $path, size: @1.size}
08 jump    → 12
09 say     {error: "invalid_path", path: $given}
10 jump    → 12
11 say     {error: "not_found", path: $path}
```

### server/r2 write

```text
00 if      [$path, "!=", ""] → 17
01 if      [$size, "<=", $max] → 15
02 head    [$path] ⇒ @3
03 if      [$etag, "!=", ""] → 08
04 if      [@3, "!=", null] → 08
05 if      [@3.etag, "!=", $etag] → 08
06 say     {error: "etag_mismatch", etag: @3.etag}
07 jump    → 20
08 put     [$path, $content, {kind: @3.kind, site: @3.site, type: $mime}] ⇒ @4
09 mirror  [acc, false]
10 if      [@3, "=", null] → 13
11 say     {path: $path, etag: @4.etag, size: @4.size, created: true}
12 jump    → 20
13 say     {path: $path, etag: @4.etag, size: @4.size, created: false}
14 jump    → 20
15 say     {error: "too_large", limit: $max}
16 jump    → 20
17 say     {error: "invalid_path", path: $given}
18 jump    → 20
19 say     {error: "not_found", path: $path}
```

### server/r2 edit

```text
00 if      [$path, "!=", ""] → 16
01 if      [$old_string, "!=", ""] → 16
02 text    [$path] ⇒ @1
03 unless  → 18
04 splice  [@1.text, $old_string, $new_string] ⇒ @2
05 if      [@2.count, ">", 0] → 12
06 if      [@2.count, "=", 1] → 14
07 head    [$path] ⇒ @3
08 put     [$path, @2.text, {kind: @3.kind, site: @3.site, type: $mime}] ⇒ @4
09 mirror  [acc, false]
10 say     {path: $path, etag: @4.etag, size: @4.size, diff: @2.diff}
11 jump    → 19
12 say     {error: "string_not_found", path: $path}
13 jump    → 19
14 say     {error: "multiple_matches", count: @2.count}
15 jump    → 19
16 say     {error: "invalid_path", path: $given}
17 jump    → 19
18 say     {error: "not_found", path: $path}
```

### server/r2 glob

```text
00 scan    [$source, $hits]
01 say     {pattern: $pattern, count: acc.count, files: acc.files}
```

### server/r2 grep

```text
00 grep    [$pattern, $source, $hits, $budget]
01 unless  → 04
02 say     {pattern: $pattern, count: acc.count, matches: acc.matches}
03 jump    → 05
04 say     {error: "invalid_regex", pattern: $pattern}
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
