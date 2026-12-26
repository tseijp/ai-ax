# database の世界で起きたこと

コードから生成した file。直接は編集しない。

### OK seed 0 Region { seed: 0, turns: 0, uses: "calm", event: "none", bulk: 0, text: 0, is_noted: false }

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

judged [yes, no] {"batch": [7, 0], "both": [0, 0], "count": [37, 0], "durable": [1, 0], "half": [79, 0], "ink": [98, 0], "intact": [1, 0], "kept": [51, 0], "lost": [0, 0], "open": [184, 0], "public": [0, 0], "round": [14, 0], "said": [79, 0], "save": [25, 0], "two": [0, 0], "undo": [36, 0], "view": [251, 0], "writer": [0, 0]}

### OK seed 5 Region { seed: 5, turns: 0, uses: "crowd", event: "crash", bulk: 0, text: 0, is_noted: false }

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
43 ok [{"type":"query","text":"select \"t437\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 4 and \"_id\" <= 7 order by \"_id\" asc limit 7 offset
44 ok [{"type":"read","page":"Sheet","view":{"top":4,"skip":0,"to":7,"scan":["t437","日付","o'k"],"search":""},"cols":["t437","日付","o'k"]}]
45 ok [{"type":"query","text":"select \"_id\" from \"Sheet\" where 1 order by \"_id\" asc limit -1 offset 0"}]
46 ok [{"type":"seat","page":"Sheet","view":{"top":4,"skip":0,"to":7,"scan":["t437","日付","o'k"],"search":""},"row":10}]
47 ok [{"type":"window","id":"w2","page":"Sheet","size":32,"by":"t437","desc":false,"skip":1}]
48 ok [{"type":"query","text":"select \"_id\", \"t437\", \"日付\", \"o'k\" from \"Sheet\" where \"_id\" in (2, 3, 4, 5, 6) order by \"_id\""}]
49 ok [{"type":"query","text":"select \"_id\", \"t437\" || '' from \"Sheet\""}]
50 ok [{"type":"query","text":"select \"_id\", \"t437\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[1,7,4,3,6,
51 ok [{"type":"query","text":"select \"t437\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 7 and \"_id\" <= 10 order by \"_id\" asc limit 10 offs
52 ok [{"type":"read","page":"Sheet","view":{"top":7,"skip":0,"to":10,"scan":["t437","日付","o'k"],"search":""},"cols":["t437","日付","o'k"]}]
53 ok [{"type":"query","text":"select \"_id\" from \"Sheet\" where 1 order by \"_id\" asc limit -1 offset 0"}]
54 ok [{"type":"seat","page":"Sheet","view":{"top":7,"skip":0,"to":10,"scan":["t437","日付","o'k"],"search":""},"row":4}]
55 ok [{"type":"window","id":"w0","page":"Sheet","size":34,"top":5}]
56 ok [{"type":"query","text":"select \"_id\", \"t437\", \"日付\", \"o'k\" from \"Sheet\" where \"_id\" in (2, 3, 4, 5, 6) order by \"_id\""}]
57 ok [{"type":"query","text":"select \"_id\", \"t437\" || '' from \"Sheet\""}]
58 ok [{"type":"query","text":"select \"_id\", \"t437\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[1,7,4,3,6,
59 ok [{"type":"query","text":"select \"_id\", \"t437\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 5 order by \"_id\" asc limit 34 offset 0"}]
60 ok [{"type":"open"}]
```

judged [yes, no] {"batch": [5, 0], "both": [7, 0], "count": [39, 0], "durable": [13, 0], "half": [72, 0], "ink": [172, 0], "intact": [1, 0], "kept": [46, 0], "lost": [0, 0], "open": [195, 0], "public": [6, 0], "round": [14, 0], "said": [72, 0], "save": [23, 0], "two": [2, 0], "undo": [16, 0], "view": [396, 0], "writer": [0, 0]}

### OK seed 10 Region { seed: 10, turns: 0, uses: "long", event: "fault", bulk: 0, text: 0, is_noted: false }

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
51 err (col exists: o'k) [{"type":"col.add","id":"ann","page":"Sheet","col":"o'k"},{"type":"style","id":"ann","page":"Sheet","row":0,"col":"日付","name":"kind
52 ok [{"type":"query","text":"select \"_id\", \"name\" from \"Sheet\" where 1 and (instr(lower(\"name\"), lower('A')) or instr(lower(\"日付\"), lower('A')) o
53 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and (instr(lower(\"name\"), lower('7')) or instr(lower(\"日付\
54 ok [{"type":"undo","id":"ann"}]
55 ok [{"type":"undo","id":"ann"}]
56 ok [{"type":"undo","id":"ann"}]
57 ok [{"type":"undo","id":"ann"}]
58 ok [{"type":"undo","id":"ann"}]
59 ok [{"type":"undo","id":"ann"}]
60 ok [{"type":"undo","id":"ann"}]
```

judged [yes, no] {"batch": [5, 0], "both": [28, 0], "count": [36, 0], "durable": [6, 0], "half": [64, 0], "ink": [210, 0], "intact": [1, 0], "kept": [44, 0], "lost": [5, 0], "open": [220, 0], "public": [9, 0], "round": [16, 0], "said": [64, 0], "save": [30, 0], "two": [0, 0], "undo": [22, 0], "view": [399, 0], "writer": [0, 0]}

### OK seed 15 Region { seed: 15, turns: 0, uses: "bulk", event: "rival", bulk: 0, text: 0, is_noted: false }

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
30 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4) order by \"_id\""}]
31 ok [{"type":"query","text":"select \"_id\", \"name\" || '' from \"Sheet\""}]
32 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in () order by \"_id\""}]
33 ok [{"type":"row.add","id":"ann","page":"Sheet","at":2,"size":3,"cells":{}}]
34 ok [{"type":"undo","id":"ann"}]
35 ok [{"type":"redo","id":"ann"}]
36 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4, 5, 6, 7) order by \"_id\""}]
37 ok [{"type":"query","text":"select \"_id\", \"name\" || '' from \"Sheet\""}]
38 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4, 7) order by \"_id\""}]
39 err (invalid col.name.name (a name has 1 to 64 letters, does not start with _ or sqlite_, is not constructor, and is not repeated)) [{"type":"col.name","
40 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4, 5, 6, 7) order by \"_id\""}]
41 ok [{"type":"query","text":"select \"_id\", \"name\" || '' from \"Sheet\""}]
42 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4, 7) order by \"_id\""}]
43 ok [{"type":"style","id":"ann","page":"Sheet","row":5,"col":"","name":"at","value":"ALPHA","loose":true}]
44 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4, 5, 6, 7) order by \"_id\""}]
45 ok [{"type":"query","text":"select \"_id\", \"name\" || '' from \"Sheet\""}]
46 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4, 7) order by \"_id\""}]
47 ok [{"type":"paint","id":"ann","page":"Sheet","cols":["more"],"name":"size","value":"1"}]
48 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4, 5, 6, 7) order by \"_id\""}]
49 ok [{"type":"query","text":"select \"_id\", \"name\" || '' from \"Sheet\""}]
50 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4, 7) order by \"_id\""}]
51 ok [{"type":"meta","under":"site/","patch":{"k":"0 8-3","k1":"0 8-3"}}]
52 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4, 5, 6, 7) order by \"_id\""}]
53 ok [{"type":"query","text":"select \"_id\", \"name\" || '' from \"Sheet\""}]
54 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4, 7) order by \"_id\""}]
55 ok [{"type":"publish"}]
56 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4, 5, 6, 7) order by \"_id\""}]
57 ok [{"type":"query","text":"select \"_id\", \"name\" || '' from \"Sheet\""}]
58 ok [{"type":"query","text":"select \"_id\", \"name\", \"x\"\"y\", \"o'k\", \"more\" from \"Sheet\" where \"_id\" in (3, 4, 7) order by \"_id\""}]
59 ok [{"type":"query","text":"select \"_id\", \"x\"\"y\" || '' from \"Sheet\""}]
60 ok [{"type":"query","text":"select \"name\", \"x\"\"y\", \"o'k\", \"more\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[5,1,6
```

judged [yes, no] {"batch": [12, 0], "both": [0, 0], "count": [68, 0], "durable": [11, 0], "half": [72, 0], "ink": [116, 0], "intact": [1, 0], "kept": [44, 0], "lost": [0, 0], "open": [258, 0], "public": [9, 0], "round": [13, 0], "said": [72, 0], "save": [43, 0], "two": [0, 0], "undo": [38, 0], "view": [307, 0], "writer": [50, 0]}

### OK seed 16 Region { seed: 16, turns: 0, uses: "calm", event: "restart", bulk: 0, text: 0, is_noted: false }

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
18 ok [{"type":"undo","id":"ann"}]
19 ok [{"type":"cell","id":"ann","page":"Sheet","row":1,"col":"o'k","text":"9/1 Beta","marks":[[5,9,"size","1"]],"now":"2023-12-31T03:00Z"}]
20 ok [{"type":"redo","id":"ann"}]
21 ok [{"type":"cell","id":"ann","page":"Sheet","row":1,"col":"o'k","text":"a it's x y","was":null,"marks":null}]
22 ok [{"type":"cell","id":"bob","page":"Sheet","row":1,"col":"o'k","text":"日本 it's x y","was":{"text":"a it's x y"},"marks":null}]
23 ok [{"type":"cell","id":"ann","page":"Sheet","row":1,"col":"o'k","text":"a it's q\\\"r","was":{"text":"a it's x y"},"marks":[[7,11,"bold","1"]]}]
24 ok [{"type":"undo","id":"ann"}]
25 ok [{"type":"undo","id":"bob"}]
26 ok [{"type":"redo","id":"ann"}]
27 ok [{"type":"redo","id":"bob"}]
28 ok [{"type":"undo","id":"ann"}]
29 ok [{"type":"undo","id":"bob"}]
30 ok [{"type":"query","text":"select \"_id\", \"日付\" || '' from \"Sheet\""}]
31 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[2,1,3,4]')) cross j
32 ok [{"type":"read","page":"Sheet","view":{"top":2,"skip":2,"to":2,"by":"日付","desc":true,"scan":["name","日付","o'k"],"search":""},"cols":["name","日付","o'k"
33 ok [{"type":"query","text":"select \"_id\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[2,1,3,4]')) cross join \"Sheet\" on \
34 ok [{"type":"seat","page":"Sheet","view":{"top":2,"skip":2,"to":2,"by":"日付","desc":true,"scan":["name","日付","o'k"],"search":""},"row":3}]
35 ok [{"type":"window","id":"w1","page":"Sheet","size":6,"top":4}]
36 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 4 order by \"_id\" asc limit 6 offset 0"}]
37 ok [{"type":"cell","id":"ann","page":"Sheet","row":2,"col":"o'k","text":"a it's x y","was":null,"marks":null}]
38 ok [{"type":"cell","id":"bob","page":"Sheet","row":2,"col":"o'k","text":"日本 it's x y","was":{"text":"a it's x y"},"marks":null}]
39 ok [{"type":"cell","id":"ann","page":"Sheet","row":2,"col":"o'k","text":"a it's q\\\"r","was":{"text":"a it's x y"},"marks":[[7,11,"bold","1"]]}]
40 ok [{"type":"undo","id":"ann"}]
41 ok [{"type":"undo","id":"bob"}]
42 ok [{"type":"redo","id":"ann"}]
43 ok [{"type":"redo","id":"bob"}]
44 ok [{"type":"undo","id":"ann"}]
45 ok [{"type":"undo","id":"bob"}]
46 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 4 order by \"_id\" asc limit 6 offset 0"}]
47 err (no col: none (cols: name, 日付, o'k)) [{"type":"row.del","id":"ann","page":"Sheet","row":3},{"type":"col.name","id":"ann","page":"Sheet","col":"none",
48 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 4 order by \"_id\" asc limit 6 offset 0"}]
49 ok [{"type":"query","text":"select \"_id\", \"o'k\" || '' from \"Sheet\""}]
50 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[1,2,4,3]')) cross j
51 ok [{"type":"read","page":"Sheet","view":{"top":0,"skip":0,"to":2147483646,"by":"o'k","desc":false,"scan":["name","日付","o'k"],"search":""},"cols":["name"
52 ok [{"type":"query","text":"select \"_id\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[1,2,4,3]')) cross join \"Sheet\" on \
53 ok [{"type":"seat","page":"Sheet","view":{"top":0,"skip":0,"to":2147483646,"by":"o'k","desc":false,"scan":["name","日付","o'k"],"search":""},"row":2}]
54 ok [{"type":"window","id":"w2","page":"Sheet","size":40,"first":2,"top":3}]
55 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\", \"o'k\" from \"Sheet\" where 1 and \"_id\" >= 4 order by \"_id\" asc limit 6 offset 0"}]
56 ok [{"type":"query","text":"select \"_id\", \"name\", \"日付\" from \"Sheet\" where 1 and \"_id\" >= 3 order by \"_id\" asc limit 40 offset 0"}]
57 ok [{"type":"save"}]
58 ok [{"type":"open"}]
59 ok [{"type":"query","text":"select \"_id\", \"o'k\" || '' from \"Sheet\""}]
60 ok [{"type":"query","text":"select \"name\", \"日付\", \"o'k\" from (select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[1,2,4,3]')) cross j
```

judged [yes, no] {"batch": [4, 0], "both": [42, 0], "count": [64, 0], "durable": [15, 0], "half": [62, 0], "ink": [120, 0], "intact": [1, 0], "kept": [46, 0], "lost": [0, 0], "open": [270, 0], "public": [3, 0], "round": [12, 0], "said": [62, 0], "save": [37, 0], "two": [0, 0], "undo": [36, 0], "view": [354, 0], "writer": [0, 0]}
