# database の状態空間の計測値と trace (安全性の定量化)

コードから生成した file。直接は編集しない。

`allocations.md` の命令と 1 行ずつ対応する。右の列はコードから取った根拠で、「判定なし」は機械でまだ確かめていない命令。

## 実行コストの配分

| 命令 | 計測値 |
| --- | --- |
| object storage への operation は、利用者の操作 1 回ごとに回数を計測してください | database の状態空間 40 seed: 操作 13609 回に GET 752 回、PUT 665 回 (操作 1 回あたり GET 0.055 回、PUT 0.049 回) |
| room (Durable Object instance) が active な duration と activation の回数を、接続と保存の回数から計測してください | 判定なし |
| 保存する bytes は、dirty page の分だけにしてください | PUT 1 回あたり 27767 bytes (合計 18464781 bytes) |
| LLM の inference は、user message 1 件ごとに request 数と token 数を計測してください | 判定なし |
| websocket と http の message は、差分 (delta) だけを送ってください | 判定なし |
| 実行コストが低いことを言葉で主張せず、操作 1 回あたりの回数と bytes を scenarios.md の計測値で示し、上限を超える変更は採用しないでください | 判定なし |

## 検証の配分

| 命令 | 計測値 |
| --- | --- |
| 状態空間ごとに、探索する seed 数と step 数を決めてください | database の状態空間 40 seed、13609 step、NG 0 seed |
| 規則ごとに、成立した回数 (pass) と違反した回数 (fail) を計測してください | 規則 19 個: 成立 26797 回、違反 0 回、1 度も評価されない規則 0 個 |
| 操作と入力の組合せは、random sampling に任せず全列挙してください | 操作 26 種: 1 度も accept されない操作 1 種 |
| 規則の検出力を、mutation testing で計測してください | 判定なし |
| mock が実装の代わりに判定を pass させていないかを、行数で計測してください | 判定なし |
| 全ての判定が pass したことを成果として報告せず、seed 数、判定数、mutation score (検出した mutant 数 ÷ 生成した mutant 数) を計測値で報告してください | 判定なし |

### OK seed 0 Region { seed: 0, turns: 0, uses: "calm", event: "none", bulk: 0, text: 0 }

```text
1 ok [{"type":"open"}]
2 ok [{"type":"import","page":"Sheet","names":["name","日付","o'k"],"rows":[[null,"alpha",null],[null,"7 Beta","2100/2/29"],["delta","9/1",null]]},{"type":"st
3 err (no rows chosen (give row, or view with equal, search, top or to)) [{"type":"row.del","id":"ann","page":"Sheet"}]
4 err (no row: 30) [{"type":"paint","id":"ann","page":"Sheet","row":30,"cols":["日付","o'k"],"name":"color","value":null},{"type":"cells","id":"ann","page":"S
5 ok [{"type":"style","id":"ann","page":"Sheet","row":3,"col":"o'k","name":"color","value":"2026/9/1"}]
6 ok [{"type":"undo","id":"ann"}]
7 ok [{"type":"redo","id":"ann"}]
8 ok [{"type":"row.add","id":"ann","page":"Sheet","cells":{"name":"7 ALPHA","日付":"alpha"}}]
9 ok [{"type":"import","id":"ann","page":"n674","names":["name","日付","o'k"],"rows":[["-3.5 gamma 12","2026/10/1 9:00","gamma 12"],["ALPHA 2026-08-03",null,n
10 ok [{"type":"undo","id":"ann"}]
11 ok [{"type":"redo","id":"ann"}]
12 ok [{"type":"undo","id":"ann"}]
13 ok [{"type":"undo","id":"ann"}]
14 ok [{"type":"undo","id":"ann"}]
15 ok [{"type":"undo","id":"ann"}]
16 ok [{"type":"undo","id":"ann"}]
17 ok [{"type":"redo","id":"ann"}]
18 ok [{"type":"redo","id":"ann"}]
19 ok [{"type":"redo","id":"ann"}]
20 ok [{"type":"redo","id":"ann"}]
21 err (no such table: nowhere) [{"type":"row.add","id":"ann","page":"Sheet","cells":{"日付":"ALPHA","o'k":"gamma 12"}},{"type":"paint","id":"ann","page":"n67
22 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from \"n674\" where 1 and (instr(lower(\"name\"), lower('gamma 12')) or instr(lower(\"日付\"),
23 ok [{"type":"read","page":"n674","view":{"top":0,"skip":0,"to":2147483646,"by":"none","desc":true,"scan":["name","日付","o'k"],"search":"gamma 12"},"cols":
24 ok [{"type":"query","text":"select \"_id\" from \"n674\" where 1 and (instr(lower(\"name\"), lower('gamma 12')) or instr(lower(\"日付\"), lower('gamma 12')
25 ok [{"type":"seat","page":"n674","view":{"top":0,"skip":0,"to":2147483646,"by":"none","desc":true,"scan":["name","日付","o'k"],"search":"gamma 12"},"row":2
26 ok [{"type":"window","id":"w2","page":"Sheet","size":32,"top":3}]
27 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 3 order by \"_id\" asc limit 32 offset 0"}]
28 ok [{"type":"undo","id":"ann"}]
29 ok [{"type":"undo","id":"ann"}]
30 ok [{"type":"undo","id":"ann"}]
31 ok [{"type":"undo","id":"ann"}]
32 ok [{"type":"undo","id":"ann"}]
33 ok [{"type":"undo","id":"ann"}]
34 ok [{"type":"redo","id":"ann"}]
35 ok [{"type":"redo","id":"ann"}]
36 ok [{"type":"redo","id":"ann"}]
37 ok [{"type":"redo","id":"ann"}]
38 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 3 order by \"_id\" asc limit 32 offset 0"}]
39 ok [{"type":"row.add","id":"ann","page":"n674","at":3,"size":3,"cells":{"name":"ALPHA","日付":"2026-08-03 2100/2/29","o'k":null}}]
40 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 3 order by \"_id\" asc limit 32 offset 0"}]
41 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 3 order by \"_id\" asc limit 32 offset 0"}]
42 ok [{"type":"cells","id":"ann","page":"Sheet","cols":["name"],"rows":[["¥95 ¥95"],["-3.5 2026/10/1 9:00"],["9/1"],["2026/9/1"]],"grow":false,"view":{"top
43 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 3 order by \"_id\" asc limit 32 offset 0"}]
44 ok [{"type":"paint","id":"ann","page":"Sheet","view":{"search":"7"},"cols":["日付","o'k"],"name":"fill","value":"red","text":false}]
45 ok [{"type":"save"}]
46 ok [{"type":"open"}]
47 ok [{"type":"undo","id":"ann"}]
48 ok [{"type":"save"}]
49 ok [{"type":"open"}]
50 ok [{"type":"redo","id":"ann"}]
51 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 4 and \"_id\" <= 7 order by \"_id\" asc limit 7 offset
52 ok [{"type":"read","page":"Sheet","view":{"top":4,"skip":0,"to":7,"scan":["name","日付","o'k"],"search":""},"cols":["name","日付","o'k"]}]
53 ok [{"type":"query","text":"select \"_id\" from \"Sheet\" where 1 order by \"_id\" asc limit -1 offset 0"}]
54 ok [{"type":"seat","page":"Sheet","view":{"top":4,"skip":0,"to":7,"scan":["name","日付","o'k"],"search":""},"row":1}]
55 ok [{"type":"window","id":"w0","page":"n674","size":4,"top":2}]
56 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"n674\" where 1 and \"_id\" >= 2 order by \"_id\" asc limit 4 offset 0"}]
57 ok [{"type":"save"}]
58 ok [{"type":"cells","id":"ann","page":"n674","cols":["name"],"rows":[["delta"],["2026/10/1 10:00"],[null],["alpha alpha"]],"grow":false,"view":{"top":1,"
59 ok [{"type":"undo","id":"ann"}]
60 ok [{"type":"redo","id":"ann"}]
```

judged [yes, no] {"batch": [4, 0], "both": [0, 0], "count": [26, 0], "dated": [2, 0], "durable": [1, 0], "half": [62, 0], "ink": [138, 0], "intact": [1, 0], "kept": [38, 0], "lined": [32, 0], "lost": [0, 0], "open": [203, 0], "round": [21, 0], "said": [62, 0], "save": [18, 0], "two": [0, 0], "undo": [18, 0], "view": [313, 0], "writer": [0, 0]}

### OK seed 5 Region { seed: 5, turns: 0, uses: "crowd", event: "crash", bulk: 0, text: 0 }

```text
1 ok [{"type":"open"}]
2 ok [{"type":"import","page":"Sheet","names":["name","日付","o'k"],"rows":[[null,null,null],["¥95 2026-08-03","8-3","2026/10/1 9:00 9/1"],[null,"10","x 9/1"]
3 ok [{"type":"cells","id":"ann","page":"Sheet","cols":["name"],"rows":[["2026/10/1 10:00 2028/2/29"],["10"],["gamma 12"]],"grow":false,"row":3,"names":{"na
4 ok [{"type":"cell","id":"ann","page":"Sheet","row":3,"col":"o'k","text":null,"marks":[[3,3,"link","1"]]}]
5 ok [{"type":"cell","id":"bob","page":"Sheet","row":5,"col":"t61","text":null,"marks":[[0,6,"size","1"]],"was":{"text":"8% 2028/2/29","marks":[[3,10,"bold"
6 ok [{"type":"undo","id":"ann"}]
7 ok [{"type":"cell","id":"ann","page":"Sheet","row":3,"col":"o'k","text":"a it's x y","was":null,"marks":null}]
8 ok [{"type":"cell","id":"bob","page":"Sheet","row":3,"col":"o'k","text":"日本 it's x y","was":{"text":"a it's x y"},"marks":null}]
9 ok [{"type":"cell","id":"ann","page":"Sheet","row":3,"col":"o'k","text":"a it's q\\\"r","was":{"text":"a it's x y"},"marks":[[7,11,"bold","1"]]}]
10 ok [{"type":"undo","id":"ann"}]
11 ok [{"type":"undo","id":"bob"}]
12 ok [{"type":"redo","id":"ann"}]
13 ok [{"type":"redo","id":"bob"}]
14 ok [{"type":"undo","id":"ann"}]
15 ok [{"type":"undo","id":"bob"}]
16 ok [{"type":"query","text":"select \"_id\", \"o'k\" || '' from \"Sheet\""}]
17 ok [{"type":"query","text":"select \"t61\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[3,2,1,4,5]')) cross 
18 ok [{"type":"read","page":"Sheet","view":{"top":2,"skip":2,"to":7,"by":"o'k","desc":true,"scan":["t61","日付","o'k"],"search":""},"cols":["t61","日付","o'k"]
19 ok [{"type":"query","text":"select \"_id\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[3,2,1,4,5]')) cross join \"Sheet\" on
20 ok [{"type":"seat","page":"Sheet","view":{"top":2,"skip":2,"to":7,"by":"o'k","desc":true,"scan":["t61","日付","o'k"],"search":""},"row":7}]
21 ok [{"type":"window","id":"w2","page":"Sheet","size":17,"first":4,"by":"日付","desc":false,"skip":4}]
22 ok [{"type":"query","text":"select \"_id\", \"日付\" || '' from \"Sheet\""}]
23 ok [{"type":"query","text":"select \"_id\", \"t61\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[3,2,1,4,5]'
24 ok [{"type":"open"}]
25 err (no page: Sheet (pages: )) [{"type":"window","id":"w2","page":"Sheet","size":1,"by":"name","desc":false,"skip":3}]
26 err (no page: Sheet (pages: )) [{"type":"window","id":"w0","page":"Sheet","size":4,"top":1}]
27 ok [{"type":"import","id":"ann","page":"Sheet","names":["name","日付","o'k"],"rows":[["0","2026-08-03 2026/10/1 10:00","9/1 2026/10/1 9:00"],[null,"2026/9/
28 ok [{"type":"save"}]
29 ok [{"type":"cell","id":"ann","page":"Sheet","row":2,"col":"日付","text":"2100/2/29","marks":[[1,9,"size","1"]]}]
30 ok [{"type":"cell","id":"bob","page":"Sheet","row":2,"col":"日付","text":"x deltaBeta","marks":[],"was":{"text":"x delta","marks":[]}}]
31 ok [{"type":"save"}]
32 err (no row: 43) [{"type":"style","id":"cat","page":"Sheet","row":3,"col":"","name":"pin","value":"gamma 12 2028/2/29"},{"type":"cells","id":"cat","page"
33 ok [{"type":"meta","under":"","patch":{"k":null}}]
34 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 3 and \"_id\" <= 2147483646 order by \"_id\" asc limit
35 ok [{"type":"read","page":"Sheet","view":{"top":3,"skip":0,"to":2147483646,"scan":["name","日付","o'k"],"search":""},"cols":["name","日付","o'k"]}]
36 ok [{"type":"query","text":"select \"_id\" from \"Sheet\" where 1 order by \"_id\" asc limit -1 offset 0"}]
37 ok [{"type":"seat","page":"Sheet","view":{"top":3,"skip":0,"to":2147483646,"scan":["name","日付","o'k"],"search":""},"row":6}]
38 ok [{"type":"window","id":"w1","page":"Sheet","size":23,"by":"name","desc":false,"skip":2}]
39 ok [{"type":"query","text":"select \"_id\", \"name\" || '' from \"Sheet\""}]
40 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[1,3,2]')) 
41 ok [{"type":"cells","id":"ann","page":"Sheet","cols":["name"],"rows":[["2026/10/1 9:00 2026-08-03"],["9/1 30円"],["8-3 delta"],["0"]],"grow":false,"names"
42 ok [{"type":"query","text":"select \"_id\", \"t437\", \"日付\", \"o'k\" from \"Sheet\" where \"_id\" in (2, 3, 4, 5, 6) order by \"_id\""}]
43 ok [{"type":"undo","id":"ann"}]
44 err (changed since then) [{"type":"undo","id":"ann"}]
45 err (changed since then) [{"type":"undo","id":"ann"}]
46 ok [{"type":"undo","id":"ann"}]
47 ok [{"type":"undo","id":"ann"}]
48 ok [{"type":"undo","id":"ann"}]
49 ok [{"type":"redo","id":"ann"}]
50 ok [{"type":"query","text":"select \"_id\", \"t437\", \"日付\", \"o'k\" from \"Sheet\" where \"_id\" in (2, 3, 4, 5, 6) order by \"_id\""}]
51 ok [{"type":"cell","id":"ann","page":"Sheet","row":1,"col":"t437","text":"9/1","marks":[[3,11,"link","1"],[1,7,"bold","1"]],"now":"2020-12-28T00:00Z"}]
52 ok [{"type":"query","text":"select \"_id\", \"t437\", \"日付\", \"o'k\" from \"Sheet\" where \"_id\" in (1, 2, 3, 5, 6) order by \"_id\""}]
53 ok [{"type":"cells","id":"cat","page":"Sheet","cols":["t437","日付","o'k"],"rows":[["30円 30円","x 1,200","x delta"],["10","10 0","2100/2/29"],["8%","2026/9/
54 ok [{"type":"query","text":"select \"_id\", \"t49\", \"日付\", \"o'k\" from \"Sheet\" where \"_id\" in (1, 2, 3, 4, 7) order by \"_id\""}]
55 ok [{"type":"save"}]
56 ok [{"type":"query","text":"select \"_id\", \"t49\", \"日付\", \"o'k\" from \"Sheet\" where \"_id\" in (1, 2, 3, 4, 7) order by \"_id\""}]
57 ok [{"type":"col.del","id":"ann","page":"Sheet","col":["o'k"]}]
58 ok [{"type":"undo","id":"ann"}]
59 ok [{"type":"redo","id":"ann"}]
60 ok [{"type":"query","text":"select \"_id\", \"t49\", \"日付\" from \"Sheet\" where \"_id\" in (1, 2, 3, 4, 7) order by \"_id\""}]
```

judged [yes, no] {"batch": [4, 0], "both": [7, 0], "count": [29, 0], "dated": [0, 0], "durable": [7, 0], "half": [82, 0], "ink": [137, 0], "intact": [1, 0], "kept": [62, 0], "lined": [53, 0], "lost": [0, 0], "open": [222, 0], "round": [17, 0], "said": [82, 0], "save": [18, 0], "two": [4, 0], "undo": [22, 0], "view": [328, 0], "writer": [0, 0]}

### OK seed 10 Region { seed: 10, turns: 0, uses: "long", event: "fault", bulk: 0, text: 0 }

```text
1 ok [{"type":"open"}]
2 ok [{"type":"import","page":"Sheet","names":["name","日付","o'k"],"rows":[[null,null,"-3.5"],["2026/9/1 delta","¥95 -3.5","2026/10/1 10:00"],[null,"9/1 2026
3 ok [{"type":"row.add","id":"ann","page":"Sheet","cells":{"name":"h0"}},{"type":"row.add","id":"ann","page":"Sheet","cells":{"name":"h1"}},{"type":"row.add
4 ok [{"type":"row.add","id":"ann","page":"Sheet","cells":{"name":"h0"}},{"type":"row.add","id":"ann","page":"Sheet","cells":{"name":"h1"}},{"type":"row.add
5 err (network lost after) [{"type":"save"}]
6 ok [{"type":"save"}]
7 ok [{"type":"redo","id":"ann"}]
8 ok [{"type":"cell","id":"ann","page":"Sheet","row":3,"col":"o'k","text":"[\"a\",\"it's\",\"x y\"]","was":null,"marks":null}]
9 ok [{"type":"cell","id":"bob","page":"Sheet","row":3,"col":"o'k","text":"[\"a\",\"it's\",\"x y\",\"日本\"]","was":{"text":"[\"a\",\"it's\",\"x y\"]"},"marks
10 ok [{"type":"cell","id":"ann","page":"Sheet","row":3,"col":"o'k","text":"[\"it's\",\"x y\"]","was":{"text":"[\"a\",\"it's\",\"x y\"]"},"marks":null}]
11 ok [{"type":"undo","id":"ann"}]
12 ok [{"type":"undo","id":"bob"}]
13 ok [{"type":"redo","id":"ann"}]
14 ok [{"type":"redo","id":"bob"}]
15 ok [{"type":"undo","id":"ann"}]
16 ok [{"type":"undo","id":"bob"}]
17 ok [{"type":"save"}]
18 ok [{"type":"open"}]
19 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 5 and \"_id\" <= 6 order by \"_id\" asc limit 6 offset
20 ok [{"type":"read","page":"Sheet","view":{"top":5,"skip":1,"to":6,"scan":["name","日付","o'k"],"search":""},"cols":["name","日付","o'k"]}]
21 ok [{"type":"query","text":"select \"_id\" from \"Sheet\" where 1 order by \"_id\" asc limit -1 offset 0"}]
22 ok [{"type":"seat","page":"Sheet","view":{"top":5,"skip":1,"to":6,"scan":["name","日付","o'k"],"search":""},"row":438}]
23 ok [{"type":"window","id":"w2","page":"Sheet","size":18,"top":6}]
24 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and (instr(lower(\"name\"), lower('2026/9/1')) or instr(lower(\"日付\")
25 ok [{"type":"read","page":"Sheet","view":{"top":243,"skip":0,"to":244,"scan":["name","日付","o'k"],"search":"2026/9/1"},"cols":["name","日付","o'k"]}]
26 ok [{"type":"query","text":"select \"_id\" from \"Sheet\" where 1 and (instr(lower(\"name\"), lower('2026/9/1')) or instr(lower(\"日付\"), lower('2026/9/1'
27 ok [{"type":"seat","page":"Sheet","view":{"top":243,"skip":0,"to":244,"scan":["name","日付","o'k"],"search":"2026/9/1"},"row":4}]
28 ok [{"type":"window","id":"w1","page":"Sheet","size":25,"scan":["name","日付","o'k"],"search":"7"}]
29 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 6 order by \"_id\" asc limit 18 offset 0"}]
30 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and (instr(lower(\"name\"), lower('7')) or instr(lower(\"日付\
31 ok [{"type":"cell","id":"ann","page":"Sheet","row":1,"col":"o'k","text":"7","marks":[[4,7,"size","1"],[3,4,"bold","1"]],"now":"2028-12-28T08:00Z"}]
32 ok [{"type":"undo","id":"ann"}]
33 ok [{"type":"redo","id":"ann"}]
34 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 6 order by \"_id\" asc limit 18 offset 0"}]
35 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and (instr(lower(\"name\"), lower('7')) or instr(lower(\"日付\
36 ok [{"type":"save"}]
37 ok [{"type":"open"}]
38 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 1 and \"_id\" <= 6 order by \"_id\" asc limit 6 offset
39 ok [{"type":"read","page":"Sheet","view":{"top":1,"skip":0,"to":6,"scan":["name","日付","o'k"],"search":""},"cols":["name","日付","o'k"]}]
40 ok [{"type":"query","text":"select \"_id\" from \"Sheet\" where 1 order by \"_id\" asc limit -1 offset 0"}]
41 ok [{"type":"seat","page":"Sheet","view":{"top":1,"skip":0,"to":6,"scan":["name","日付","o'k"],"search":""},"row":911}]
42 ok [{"type":"window","id":"w0","page":"Sheet","size":25,"first":1,"scan":["name","日付","o'k"],"search":"A","equal":["_id","4"]}]
43 ok [{"type":"query","text":"select \"_id\", \"日付\" || '' from \"Sheet\""}]
44 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[3,2,1,4,5,6,7,8,9,1
45 ok [{"type":"read","page":"Sheet","view":{"top":0,"skip":0,"to":5,"by":"日付","desc":false,"scan":["name","日付","o'k"],"search":""},"cols":["name","日付","o'k
46 ok [{"type":"query","text":"select \"_id\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[3,2,1,4,5,6,7,8,9,10,11,12,13,14,15,1
47 ok [{"type":"seat","page":"Sheet","view":{"top":0,"skip":0,"to":5,"by":"日付","desc":false,"scan":["name","日付","o'k"],"search":""},"row":435}]
48 ok [{"type":"window","id":"w1","page":"Sheet","size":32,"first":3,"scan":["name","日付","o'k"],"search":"7","equal":["_id","2"]}]
49 ok [{"type":"query","text":"select \"_id\", \"name\" from \"Sheet\" where 1 and (instr(lower(\"name\"), lower('A')) or instr(lower(\"日付\"), lower('A')) o
50 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and (instr(lower(\"name\"), lower('7')) or instr(lower(\"日付\
51 ok [{"type":"col.add","id":"ann","page":"Sheet","col":"o'k"},{"type":"style","id":"ann","page":"Sheet","row":0,"col":"日付","name":"kind","value":"number"}
52 ok [{"type":"query","text":"select \"_id\", \"name\" from \"Sheet\" where \"_id\" in () order by \"_id\""}]
53 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where \"_id\" in () order by \"_id\""}]
54 ok [{"type":"cell","id":"ann","page":"Sheet","row":3,"col":"o'k","text":"[\"a\",\"it's\",\"x y\"]","was":null,"marks":null}]
55 ok [{"type":"cell","id":"bob","page":"Sheet","row":3,"col":"o'k","text":"[\"a\",\"it's\",\"x y\",\"日本\"]","was":{"text":"[\"a\",\"it's\",\"x y\"]"},"mark
56 ok [{"type":"cell","id":"ann","page":"Sheet","row":3,"col":"o'k","text":"[\"a\",\"it's\"]","was":{"text":"[\"a\",\"it's\",\"x y\"]"},"marks":null}]
57 ok [{"type":"undo","id":"ann"}]
58 ok [{"type":"undo","id":"bob"}]
59 ok [{"type":"redo","id":"ann"}]
60 ok [{"type":"redo","id":"bob"}]
```

judged [yes, no] {"batch": [3, 0], "both": [70, 0], "count": [31, 0], "dated": [0, 0], "durable": [5, 0], "half": [62, 0], "ink": [216, 0], "intact": [1, 0], "kept": [42, 0], "lined": [35, 0], "lost": [3, 0], "open": [252, 0], "round": [13, 0], "said": [62, 0], "save": [26, 0], "two": [0, 0], "undo": [16, 0], "view": [386, 0], "writer": [0, 0]}

### OK seed 15 Region { seed: 15, turns: 0, uses: "bulk", event: "rival", bulk: 0, text: 0 }

```text
1 ok [{"type":"open"}]
2 ok [{"type":"import","page":"Sheet","names":["name","日付","o'k"],"rows":[[null,"Beta 8%","7"],[null,"0",null],["2100/2/29 30円",null,"30円"]]},{"type":"style
3 ok [{"type":"save"}]
4 ok [{"type":"meta","patch":{"mine":"1"}}]
5 err (store conflict) [{"type":"save"}]
6 ok [{"type":"open"}]
7 ok [{"type":"query","text":"select \"_id\", \"o'k\" || '' from \"Sheet\""}]
8 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[3,1,2]')) cross join
9 ok [{"type":"read","page":"Sheet","view":{"top":0,"skip":0,"to":0,"by":"o'k","desc":true,"scan":["name","日付","o'k"],"search":""},"cols":["name","日付","o'k"
10 ok [{"type":"query","text":"select \"_id\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[3,1,2]')) cross join \"Sheet\" on \"_
11 ok [{"type":"seat","page":"Sheet","view":{"top":0,"skip":0,"to":0,"by":"o'k","desc":true,"scan":["name","日付","o'k"],"search":""},"row":2}]
12 ok [{"type":"window","id":"w1","page":"Sheet","size":25,"top":3}]
13 ok [{"type":"query","text":"select \"_id\", \"日付\" || '' from \"Sheet\""}]
14 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[1,2,3]')) cross joi
15 ok [{"type":"read","page":"Sheet","view":{"top":0,"skip":0,"to":0,"by":"日付","desc":true,"scan":["name","日付","o'k"],"search":""},"cols":["name","日付","o'k"
16 ok [{"type":"query","text":"select \"_id\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[1,2,3]')) cross join \"Sheet\" on \"_
17 ok [{"type":"seat","page":"Sheet","view":{"top":0,"skip":0,"to":0,"by":"日付","desc":true,"scan":["name","日付","o'k"],"search":""},"row":4}]
18 ok [{"type":"window","id":"w2","page":"Sheet","size":23,"by":"name","desc":true,"skip":4}]
19 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 3 order by \"_id\" asc limit 25 offset 0"}]
20 ok [{"type":"query","text":"select \"_id\", \"name\" || '' from \"Sheet\""}]
21 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[3,1,2]')) 
22 ok [{"type":"save"}]
23 ok [{"type":"cells","id":"ann","page":"Sheet","cols":["name","日付","more"],"rows":[["2026-08-03","2100/2/29 0","8% 9/1"],["9/1","-3.5 alpha","Beta"],["1,2
24 ok [{"type":"undo","id":"ann"}]
25 ok [{"type":"redo","id":"ann"}]
26 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4) order by \"_id\""}]
27 ok [{"type":"query","text":"select \"_id\", \"name\" || '' from \"Sheet\""}]
28 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in () order by \"_id\""}]
29 ok [{"type":"row.clear","id":"ann","page":"Sheet","row":4}]
30 ok [{"type":"undo","id":"ann"}]
31 ok [{"type":"save"}]
32 ok [{"type":"open"}]
33 ok [{"type":"redo","id":"ann"}]
34 ok [{"type":"undo","id":"ann"}]
35 ok [{"type":"undo","id":"ann"}]
36 ok [{"type":"undo","id":"ann"}]
37 ok [{"type":"undo","id":"ann"}]
38 ok [{"type":"redo","id":"ann"}]
39 ok [{"type":"redo","id":"ann"}]
40 ok [{"type":"redo","id":"ann"}]
41 ok [{"type":"redo","id":"ann"}]
42 err (no format: size "red" (bold, italic, underline, strike and code take "1". color and fill take a CSS color. size, spacing and indent take a number wi
43 ok [{"type":"style","id":"ann","page":"Sheet","row":0,"col":"o'k","name":"width","value":"delta 8%"}]
44 ok [{"type":"undo","id":"ann"}]
45 ok [{"type":"redo","id":"ann"}]
46 ok [{"type":"save"}]
47 ok [{"type":"open"}]
48 ok [{"type":"meta","patch":{"mine":"1"}}]
49 err (store conflict) [{"type":"save"}]
50 ok [{"type":"open"}]
51 ok [{"type":"save"}]
52 ok [{"type":"meta","patch":{"mine":"1"}}]
53 err (store conflict) [{"type":"save"}]
54 ok [{"type":"open"}]
55 ok [{"type":"query","text":"select \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where 1 and (instr(lower(\"name\"), lower('8%')) or instr(lower
56 ok [{"type":"read","page":"Sheet","view":{"top":4,"skip":0,"to":8,"scan":["name","x\"y","o'k","more"],"search":"8%"},"cols":["name","x\"y","o'k","more"]}
57 ok [{"type":"query","text":"select \"_id\" from \"Sheet\" where 1 and (instr(lower(\"name\"), lower('8%')) or instr(lower(\"x\"\"y\"), lower('8%')) or in
58 ok [{"type":"seat","page":"Sheet","view":{"top":4,"skip":0,"to":8,"scan":["name","x\"y","o'k","more"],"search":"8%"},"row":3}]
59 ok [{"type":"window","id":"w1","page":"Sheet","size":17,"first":2,"top":4}]
60 ok [{"type":"query","text":"select \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where 1 and \"_id\" >= 4 and \"_id\" <= 4 order by \"_id\" asc 
```

judged [yes, no] {"batch": [9, 0], "both": [0, 0], "count": [77, 0], "dated": [1, 0], "durable": [14, 0], "half": [70, 0], "ink": [93, 0], "intact": [1, 0], "kept": [40, 0], "lined": [33, 0], "lost": [0, 0], "open": [219, 0], "round": [15, 0], "said": [70, 0], "save": [45, 0], "two": [0, 0], "undo": [30, 0], "view": [306, 0], "writer": [65, 0]}

### OK seed 16 Region { seed: 16, turns: 0, uses: "calm", event: "restart", bulk: 0, text: 0 }

```text
1 ok [{"type":"open"}]
2 ok [{"type":"import","page":"Sheet","names":["name","日付","o'k"],"rows":[[null,null,"alpha"],["¥95","8-3",null],["2028/2/29",null,"gamma 12 gamma 12"]]},{"
3 ok [{"type":"row.add","id":"ann","page":"Sheet","cells":{"name":"30円 10","o'k":"-3.5 Beta"},"now":"2025-12-29T05:00Z"}]
4 ok [{"type":"undo","id":"ann"}]
5 ok [{"type":"redo","id":"ann"}]
6 ok [{"type":"cell","id":"ann","page":"Sheet","row":4,"col":"o'k","text":"delta","marks":[]}]
7 ok [{"type":"undo","id":"ann"}]
8 ok [{"type":"undo","id":"ann"}]
9 ok [{"type":"undo","id":"ann"}]
10 ok [{"type":"undo","id":"ann"}]
11 ok [{"type":"undo","id":"ann"}]
12 ok [{"type":"undo","id":"ann"}]
13 ok [{"type":"undo","id":"ann"}]
14 ok [{"type":"redo","id":"ann"}]
15 ok [{"type":"redo","id":"ann"}]
16 ok [{"type":"redo","id":"ann"}]
17 ok [{"type":"col.name","id":"ann","page":"Sheet","col":"o'k","name":"n980"}]
18 ok [{"type":"cell","id":"ann","page":"Sheet","row":1,"col":"n980","text":"9/1 Beta","marks":[[5,9,"size","1"]],"now":"2023-12-31T03:00Z"}]
19 ok [{"type":"save"}]
20 ok [{"type":"open"}]
21 ok [{"type":"undo","id":"ann"}]
22 ok [{"type":"save"}]
23 ok [{"type":"open"}]
24 ok [{"type":"redo","id":"ann"}]
25 ok [{"type":"cells","id":"ann","page":"Sheet","cols":["name","日付"],"rows":[["30円","Beta 7"],["-3.5","8% 9/1"]],"grow":false,"looks":[[1,0,0,8,"bold","1"]
26 ok [{"type":"undo","id":"ann"}]
27 ok [{"type":"redo","id":"ann"}]
28 ok [{"type":"import","id":"ann","page":"計画","names":["name","日付","o'k"],"rows":[["alpha 2026-08-03","gamma 12 2026/10/1 9:00",null],[null,"1,200","30円"],
29 ok [{"type":"undo","id":"ann"}]
30 ok [{"type":"redo","id":"ann"}]
31 ok [{"type":"page.add","id":"ann","page":"計画"}]
32 ok [{"type":"query","text":"select \"_id\", \"日付\" || '' from \"Sheet\""}]
33 ok [{"type":"query","text":"select \"name\", \"日付\", \"n980\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[6,2,5,1,3,4]')) cr
34 ok [{"type":"read","page":"Sheet","view":{"top":1,"skip":1,"to":6,"by":"日付","desc":false,"scan":["name","日付","n980"],"search":""},"cols":["name","日付","n9
35 ok [{"type":"query","text":"select \"_id\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[6,2,5,1,3,4]')) cross join \"Sheet\" 
36 ok [{"type":"seat","page":"Sheet","view":{"top":1,"skip":1,"to":6,"by":"日付","desc":false,"scan":["name","日付","n980"],"search":""},"row":7}]
37 ok [{"type":"window","id":"w0","page":"Sheet","size":1,"top":1}]
38 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"n980\" from \"Sheet\" where 1 and \"_id\" >= 1 order by \"_id\" asc limit 1 offset 0"}]
39 ok [{"type":"undo","id":"ann"}]
40 ok [{"type":"undo","id":"ann"}]
41 ok [{"type":"undo","id":"ann"}]
42 ok [{"type":"undo","id":"ann"}]
43 ok [{"type":"undo","id":"ann"}]
44 ok [{"type":"redo","id":"ann"}]
45 ok [{"type":"redo","id":"ann"}]
46 ok [{"type":"redo","id":"ann"}]
47 ok [{"type":"redo","id":"ann"}]
48 ok [{"type":"redo","id":"ann"}]
49 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"n980\" from \"Sheet\" where \"_id\" in (1) order by \"_id\""}]
50 ok [{"type":"query","text":"select \"_id\", \"name\" || '' from \"計画\""}]
51 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[3,1,2]')) cross joi
52 ok [{"type":"read","page":"計画","view":{"top":0,"skip":0,"to":0,"by":"name","desc":false,"scan":["name","日付","o'k"],"search":""},"cols":["name","日付","o'k"
53 ok [{"type":"query","text":"select \"_id\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[3,1,2]')) cross join \"計画\" on \"_id\
54 ok [{"type":"seat","page":"計画","view":{"top":0,"skip":0,"to":0,"by":"name","desc":false,"scan":["name","日付","o'k"],"search":""},"row":5}]
55 ok [{"type":"window","id":"w0","page":"計画 2","size":12,"by":"name","desc":false,"skip":1}]
56 ok [{"type":"query","text":"select \"_id\" from \"計画 2\" where 1 order by \"_id\" asc limit 12 offset 1"}]
57 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from \"計画\" where 1 and (instr(lower(\"name\"), lower('2026/10/1 9:00')) or instr(lower(\"日付
58 ok [{"type":"read","page":"計画","view":{"top":1,"skip":1,"to":1,"scan":["name","日付","o'k"],"search":"2026/10/1 9:00"},"cols":["name","日付","o'k"]}]
59 ok [{"type":"query","text":"select \"_id\" from \"計画\" where 1 and (instr(lower(\"name\"), lower('2026/10/1 9:00')) or instr(lower(\"日付\"), lower('2026/1
60 ok [{"type":"seat","page":"計画","view":{"top":1,"skip":1,"to":1,"scan":["name","日付","o'k"],"search":"2026/10/1 9:00"},"row":4}]
```

judged [yes, no] {"batch": [8, 0], "both": [0, 0], "count": [60, 0], "dated": [1, 0], "durable": [13, 0], "half": [75, 0], "ink": [88, 0], "intact": [1, 0], "kept": [51, 0], "lined": [45, 0], "lost": [0, 0], "open": [232, 0], "round": [14, 0], "said": [75, 0], "save": [37, 0], "two": [0, 0], "undo": [34, 0], "view": [255, 0], "writer": [0, 0]}
