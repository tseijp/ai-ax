# database の世界で起きたこと

コードから生成した file。直接は編集しない。

## 手書きの scenario

### same.ts: 同じ値を書き直した後の保存は PUT しない

available 22/22、count 28/28、replay 9/9、compile 7/7、robust 14/14、writer 3/3、intact 7/7、durable 3/3

費用 (GET 換算): 観測 38.5、丸ごと保存 38.5、保存待ち 37.5、待ちの基準 0

### smoke.ts: 起動、書き込み、保存、再起動

available 6/6、count 10/10、replay 3/3、compile 2/2、robust 3/3、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 12.5、待ちの基準 12.5

## seed から作った scenario

### seed 0: calm / none / bulk 0 / japanese

available 17/17、count 21/21、replay 13/13、compile 11/11、robust 13/13、writer 2/2、intact 5/5、durable 2/2

費用 (GET 換算): 観測 26、丸ごと保存 26、保存待ち 25、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 col.add |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | send do1 leave |  | do1 |
| 26 | 0 | recv do1 |  | do1 |
| 27 | 0 | send do1 cell |  | do1 |
| 28 | 0 | recv do1 |  | do1 |
| 29 | 0 | flushing do1 | +room/0 +495B | do1 |
| 30 | 0 | landing do1 |  | do1 |
| 31 | 0 | send do1 import |  | do1 |
| 32 | 0 | recv do1 |  | do1 |
| 33 | 0 | send do1 publish |  | do1 |
| 34 | 0 | recv do1 |  | do1 |
| 35 | 0 | send do1 exec |  | do1 |
| 36 | 0 | recv do1 |  | do1 |
| 37 | 0 | send do1 page.name |  | do1 |
| 38 | 0 | recv do1 |  | do1 |
| 39 | 0 | send do1 row.add |  | do1 |
| 40 | 0 | recv do1 |  | do1 |
| 41 | 0 | send do1 page.copy |  | do1 |
| 42 | 0 | recv do1 |  | do1 |
| 43 | 0 | send do1 undo |  | do1 |
| 44 | 0 | recv do1 |  | do1 |
| 45 | 0 | send do1 undo |  | do1 |
| 46 | 0 | recv do1 |  | do1 |
| 47 | 0 | flushing do1 | +402B | do1 |
| 48 | 0 | landing do1 |  | do1 |
| 49 | 0 | audit do1 |  | do1 |
| 50 | 0 | kill do1 |  | do1 |
| 51 | 0 | boot do1 do |  |  |
| 52 | 0 | audit do1 |  | do1 |

### seed 1: crowd / none / bulk 0 / symbol

available 9/9、count 13/13、replay 2/2、compile 5/5、robust 6/6、writer 1/1、intact 3/3、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 12.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 col.clear |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | settle do1 |  | do1 |
| 26 | 0 | send do1 page.name |  | do1 |
| 27 | 0 | recv do1 |  | do1 |
| 28 | 0 | settle do1 |  | do1 |
| 29 | 0 | send do1 redo |  | do1 |
| 30 | 0 | recv do1 |  | do1 |
| 31 | 0 | settle do1 |  | do1 |
| 32 | 0 | send do1 exec |  | do1 |
| 33 | 0 | recv do1 |  | do1 |
| 34 | 0 | settle do1 |  | do1 |
| 35 | 0 | send do1 page.del |  | do1 |
| 36 | 0 | recv do1 |  | do1 |
| 37 | 0 | settle do1 |  | do1 |
| 38 | 0 | flushing do1 | +room/0 +495B | do1 |
| 39 | 0 | landing do1 |  | do1 |
| 40 | 0 | audit do1 |  | do1 |
| 41 | 0 | kill do1 |  | do1 |
| 42 | 0 | boot do1 do |  |  |
| 43 | 0 | audit do1 |  | do1 |

### seed 2: long / none / bulk 0 / lengthy

available 8/8、count 22/22、replay 2/2、compile 1/1、robust 1/1

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 style |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | tick 94 |  | do1 |
| 27 | 12.813 | kill do1 |  | do1 |
| 30 | 94 | boot do1 do |  |  |
| 31 | 94 | send do1 exec |  | do1 |
| 32 | 94 | recv do1 |  | do1 |
| 33 | 94 | tick 110 |  | do1 |
| 35 | 106.813 | kill do1 |  | do1 |
| 38 | 204 | boot do1 do |  |  |
| 39 | 204 | send do1 apply |  | do1 |
| 40 | 204 | recv do1 |  | do1 |
| 41 | 204 | tick 48 |  | do1 |
| 43 | 216.813 | kill do1 |  | do1 |
| 46 | 252 | boot do1 do |  |  |
| 47 | 252 | send do1 undo |  | do1 |
| 48 | 252 | recv do1 |  | do1 |
| 49 | 252 | tick 82 |  | do1 |
| 51 | 264.813 | kill do1 |  | do1 |
| 54 | 334 | boot do1 do |  |  |
| 55 | 334 | send do1 meta |  | do1 |
| 56 | 334 | recv do1 |  | do1 |
| 57 | 334 | tick 69 |  | do1 |
| 59 | 346.813 | kill do1 |  | do1 |
| 62 | 403 | boot do1 do |  |  |
| 63 | 403 | flushing do1 |  | do1 |
| 64 | 403 | landing do1 |  | do1 |
| 65 | 403 | audit do1 |  | do1 |
| 66 | 403 | kill do1 |  | do1 |
| 67 | 403 | boot do1 do |  |  |
| 68 | 403 | audit do1 |  | do1 |

### seed 3: bulk / none / bulk 0 / ascii

available 10/10、count 19/19、replay 3/3、compile 2/2、robust 4/4、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 12.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 redo |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | flushing do1 | +room/0 +495B | do1 |
| 26 | 0 | landing do1 |  | do1 |
| 27 | 0 | send do1 absorb |  | do1 |
| 28 | 0 | recv do1 |  | do1 |
| 29 | 0 | flushing do1 |  | do1 |
| 30 | 0 | landing do1 |  | do1 |
| 31 | 0 | kill do1 |  | do1 |
| 32 | 0 | boot do1 do |  |  |
| 33 | 0 | send do1 absorb |  | do1 |
| 34 | 0 | recv do1 |  | do1 |
| 35 | 0 | flushing do1 |  | do1 |
| 36 | 0 | landing do1 |  | do1 |
| 37 | 0 | send do1 undo |  | do1 |
| 38 | 0 | recv do1 |  | do1 |
| 39 | 0 | kill do1 |  | do1 |
| 40 | 0 | boot do1 do |  |  |
| 41 | 0 | send do1 row.add |  | do1 |
| 42 | 0 | recv do1 |  | do1 |
| 43 | 0 | flushing do1 |  | do1 |
| 44 | 0 | landing do1 |  | do1 |
| 45 | 0 | flushing do1 |  | do1 |
| 46 | 0 | landing do1 |  | do1 |
| 47 | 0 | audit do1 |  | do1 |
| 48 | 0 | kill do1 |  | do1 |
| 49 | 0 | boot do1 do |  |  |
| 50 | 0 | audit do1 |  | do1 |

### seed 4: calm / crash / bulk 0 / symbol

available 7/7、count 17/17、replay 3/3、compile 2/2、robust 2/2

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 col.name |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | send do1 leave |  | do1 |
| 26 | 0 | recv do1 |  | do1 |
| 27 | 0 | hold main put |  | do1 |
| 28 | 0 | flushing do1 |  | do1 |
| 29 | 0 | kill do1 |  | do1 |
| 30 | 0 | release arrive | +room/0 +495B |  |
| 31 | 0 | boot do1 do |  |  |
| 32 | 0 | send do1 col.name |  | do1 |
| 33 | 0 | recv do1 |  | do1 |
| 34 | 0 | send do1 apply |  | do1 |
| 35 | 0 | recv do1 |  | do1 |
| 36 | 0 | send do1 page.add |  | do1 |
| 37 | 0 | recv do1 |  | do1 |
| 38 | 0 | flushing do1 |  | do1 |
| 39 | 0 | landing do1 |  | do1 |
| 40 | 0 | send do1 exec |  | do1 |
| 41 | 0 | recv do1 |  | do1 |
| 42 | 0 | flushing do1 |  | do1 |
| 43 | 0 | landing do1 |  | do1 |
| 44 | 0 | send do1 undo |  | do1 |
| 45 | 0 | recv do1 |  | do1 |
| 46 | 0 | hold main put |  | do1 |
| 47 | 0 | flushing do1 |  | do1 |
| 48 | 0 | kill do1 |  | do1 |
| 49 | 0 | release lose |  |  |
| 50 | 0 | boot do1 do |  |  |
| 51 | 0 | send do1 row.clear |  | do1 |
| 52 | 0 | recv do1 |  | do1 |
| 53 | 0 | send do1 row.del |  | do1 |
| 54 | 0 | recv do1 |  | do1 |
| 55 | 0 | send do1 exec |  | do1 |
| 56 | 0 | recv do1 |  | do1 |
| 57 | 0 | flushing do1 |  | do1 |
| 58 | 0 | landing do1 |  | do1 |
| 59 | 0 | send do1 undo |  | do1 |
| 60 | 0 | recv do1 |  | do1 |
| 61 | 0 | hold main put |  | do1 |
| 62 | 0 | flushing do1 |  | do1 |
| 63 | 0 | kill do1 |  | do1 |
| 64 | 0 | release arrive |  |  |
| 65 | 0 | boot do1 do |  |  |
| 66 | 0 | send do1 page.add |  | do1 |
| 67 | 0 | recv do1 |  | do1 |
| 68 | 0 | send do1 row.clear |  | do1 |
| 69 | 0 | recv do1 |  | do1 |
| 70 | 0 | send do1 undo |  | do1 |
| 71 | 0 | recv do1 |  | do1 |
| 72 | 0 | flushing do1 |  | do1 |
| 73 | 0 | landing do1 |  | do1 |
| 74 | 0 | flushing do1 |  | do1 |
| 75 | 0 | landing do1 |  | do1 |
| 76 | 0 | audit do1 |  | do1 |
| 77 | 0 | kill do1 |  | do1 |
| 78 | 0 | boot do1 do |  |  |
| 79 | 0 | audit do1 |  | do1 |

### seed 5: crowd / crash / bulk 0 / lengthy

available 7/7、count 17/17、replay 2/2、compile 2/2、robust 2/2

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 col.del |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | settle do1 |  | do1 |
| 26 | 0 | send do1 window |  | do1 |
| 27 | 0 | recv do1 |  | do1 |
| 28 | 0 | hold main put |  | do1 |
| 29 | 0 | flushing do1 |  | do1 |
| 30 | 0 | kill do1 |  | do1 |
| 31 | 0 | release lose |  |  |
| 32 | 0 | boot do1 do |  |  |
| 33 | 0 | send do1 leave |  | do1 |
| 34 | 0 | recv do1 |  | do1 |
| 35 | 0 | settle do1 |  | do1 |
| 36 | 0 | send do1 redo |  | do1 |
| 37 | 0 | recv do1 |  | do1 |
| 38 | 0 | settle do1 |  | do1 |
| 39 | 0 | send do1 row.add |  | do1 |
| 40 | 0 | recv do1 |  | do1 |
| 41 | 0 | hold main put |  | do1 |
| 42 | 0 | flushing do1 |  | do1 |
| 43 | 0 | kill do1 |  | do1 |
| 44 | 0 | release lose |  |  |
| 45 | 0 | boot do1 do |  |  |
| 46 | 0 | send do1 page.add |  | do1 |
| 47 | 0 | recv do1 |  | do1 |
| 48 | 0 | settle do1 |  | do1 |
| 49 | 0 | send do1 exec |  | do1 |
| 50 | 0 | recv do1 |  | do1 |
| 51 | 0 | hold main put |  | do1 |
| 52 | 0 | flushing do1 |  | do1 |
| 53 | 0 | kill do1 |  | do1 |
| 54 | 0 | release lose |  |  |
| 55 | 0 | boot do1 do |  |  |
| 56 | 0 | send do1 page.add |  | do1 |
| 57 | 0 | recv do1 |  | do1 |
| 58 | 0 | settle do1 |  | do1 |
| 59 | 0 | flushing do1 |  | do1 |
| 60 | 0 | landing do1 |  | do1 |
| 61 | 0 | audit do1 |  | do1 |
| 62 | 0 | kill do1 |  | do1 |
| 63 | 0 | boot do1 do |  |  |
| 64 | 0 | audit do1 |  | do1 |

### seed 6: long / crash / bulk 0 / ascii

available 13/13、count 33/33、replay 2/2、compile 1/1、robust 2/2、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 25.001、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 import |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | tick 63776 |  | do1 |
| 27 | 2.813 | flushing do1 | +room/0 +778B | do1 |
| 28 | 2.813 | landing do1 |  | do1 |
| 31 | 12.813 | kill do1 |  | do1 |
| 34 | 63776 | boot do1 do |  |  |
| 35 | 63776 | send do1 page.del |  | do1 |
| 36 | 63776 | recv do1 |  | do1 |
| 37 | 63776 | hold main put |  | do1 |
| 38 | 63776 | flushing do1 |  | do1 |
| 39 | 63776 | kill do1 |  | do1 |
| 40 | 63776 | release arrive |  |  |
| 41 | 63776 | boot do1 do |  |  |
| 42 | 63776 | send do1 publish |  | do1 |
| 43 | 63776 | recv do1 |  | do1 |
| 44 | 63776 | tick 89 |  | do1 |
| 46 | 63788.813 | kill do1 |  | do1 |
| 49 | 63865 | boot do1 do |  |  |
| 50 | 63865 | send do1 row.add |  | do1 |
| 51 | 63865 | recv do1 |  | do1 |
| 52 | 63865 | tick 76 |  | do1 |
| 54 | 63877.813 | kill do1 |  | do1 |
| 57 | 63941 | boot do1 do |  |  |
| 58 | 63941 | send do1 page.del |  | do1 |
| 59 | 63941 | recv do1 |  | do1 |
| 60 | 63941 | hold main put |  | do1 |
| 61 | 63941 | flushing do1 |  | do1 |
| 62 | 63941 | kill do1 |  | do1 |
| 63 | 63941 | release arrive |  |  |
| 64 | 63941 | boot do1 do |  |  |
| 65 | 63941 | send do1 page.copy |  | do1 |
| 66 | 63941 | recv do1 |  | do1 |
| 67 | 63941 | tick 95 |  | do1 |
| 69 | 63953.813 | kill do1 |  | do1 |
| 72 | 64036 | boot do1 do |  |  |
| 73 | 64036 | send do1 page.copy |  | do1 |
| 74 | 64036 | recv do1 |  | do1 |
| 75 | 64036 | hold main put |  | do1 |
| 76 | 64036 | flushing do1 |  | do1 |
| 77 | 64036 | kill do1 |  | do1 |
| 78 | 64036 | release arrive |  |  |
| 79 | 64036 | boot do1 do |  |  |
| 80 | 64036 | send do1 col.add |  | do1 |
| 81 | 64036 | recv do1 |  | do1 |
| 82 | 64036 | tick 17568 |  | do1 |
| 84 | 64048.813 | kill do1 |  | do1 |
| 87 | 81604 | boot do1 do |  |  |
| 88 | 81604 | flushing do1 |  | do1 |
| 89 | 81604 | landing do1 |  | do1 |
| 90 | 81604 | audit do1 |  | do1 |
| 91 | 81604 | kill do1 |  | do1 |
| 92 | 81604 | boot do1 do |  |  |
| 93 | 81604 | audit do1 |  | do1 |

### seed 7: bulk / crash / bulk 0 / japanese

available 7/7、count 17/17、replay 3/3、compile 2/2、robust 2/2

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 import |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | send do1 import |  | do1 |
| 26 | 0 | recv do1 |  | do1 |
| 27 | 0 | hold main put |  | do1 |
| 28 | 0 | flushing do1 |  | do1 |
| 29 | 0 | kill do1 |  | do1 |
| 30 | 0 | release lose |  |  |
| 31 | 0 | boot do1 do |  |  |
| 32 | 0 | send do1 absorb |  | do1 |
| 33 | 0 | recv do1 |  | do1 |
| 34 | 0 | flushing do1 |  | do1 |
| 35 | 0 | landing do1 |  | do1 |
| 36 | 0 | send do1 absorb |  | do1 |
| 37 | 0 | recv do1 |  | do1 |
| 38 | 0 | send do1 col.name |  | do1 |
| 39 | 0 | recv do1 |  | do1 |
| 40 | 0 | hold main put |  | do1 |
| 41 | 0 | flushing do1 |  | do1 |
| 42 | 0 | kill do1 |  | do1 |
| 43 | 0 | release arrive |  |  |
| 44 | 0 | boot do1 do |  |  |
| 45 | 0 | send do1 redo |  | do1 |
| 46 | 0 | recv do1 |  | do1 |
| 47 | 0 | flushing do1 |  | do1 |
| 48 | 0 | landing do1 |  | do1 |
| 49 | 0 | send do1 meta |  | do1 |
| 50 | 0 | recv do1 |  | do1 |
| 51 | 0 | hold main put |  | do1 |
| 52 | 0 | flushing do1 |  | do1 |
| 53 | 0 | kill do1 |  | do1 |
| 54 | 0 | release arrive |  |  |
| 55 | 0 | boot do1 do |  |  |
| 56 | 0 | send do1 absorb |  | do1 |
| 57 | 0 | recv do1 |  | do1 |
| 58 | 0 | flushing do1 |  | do1 |
| 59 | 0 | landing do1 |  | do1 |
| 60 | 0 | flushing do1 |  | do1 |
| 61 | 0 | landing do1 |  | do1 |
| 62 | 0 | audit do1 |  | do1 |
| 63 | 0 | kill do1 |  | do1 |
| 64 | 0 | boot do1 do |  |  |
| 65 | 0 | audit do1 |  | do1 |

### seed 8: calm / fault / bulk 0 / lengthy

available 10/10、count 19/19、replay 4/4、compile 3/3、robust 5/5、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 15.5、丸ごと保存 14.5、保存待ち 12.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 page.add |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | fail main put.after |  | do1 |
| 26 | 0 | send do1 redo |  | do1 |
| 27 | 0 | recv do1 |  | do1 |
| 28 | 0 | flushing do1 | +room/0 +495B | do1 |
| 29 | 0 | landing do1 |  | do1 |
| 30 | 0 | send do1 col.add |  | do1 |
| 31 | 0 | recv do1 |  | do1 |
| 32 | 0 | flushing do1 |  | do1 |
| 33 | 0 | landing do1 |  | do1 |
| 34 | 0 | kill do1 |  | do1 |
| 35 | 0 | boot do1 do |  |  |
| 36 | 0 | send do1 col.del |  | do1 |
| 37 | 0 | recv do1 |  | do1 |
| 38 | 0 | flushing do1 |  | do1 |
| 39 | 0 | landing do1 |  | do1 |
| 40 | 0 | send do1 import |  | do1 |
| 41 | 0 | recv do1 |  | do1 |
| 42 | 0 | send do1 col.clear |  | do1 |
| 43 | 0 | recv do1 |  | do1 |
| 44 | 0 | send do1 leave |  | do1 |
| 45 | 0 | recv do1 |  | do1 |
| 46 | 0 | fail main get |  | do1 |
| 47 | 0 | send do1 style |  | do1 |
| 48 | 0 | recv do1 |  | do1 |
| 49 | 0 | flushing do1 |  | do1 |
| 50 | 0 | landing do1 |  | do1 |
| 51 | 0 | send do1 undo |  | do1 |
| 52 | 0 | recv do1 |  | do1 |
| 53 | 0 | flushing do1 |  | do1 |
| 54 | 0 | landing do1 |  | do1 |
| 55 | 0 | kill do1 |  | do1 |
| 56 | 0 | boot do1 do |  |  |
| 57 | 0 | send do1 leave |  | do1 |
| 58 | 0 | recv do1 |  | do1 |
| 59 | 0 | send do1 col.add |  | do1 |
| 60 | 0 | recv do1 |  | do1 |
| 61 | 0 | send do1 import |  | do1 |
| 62 | 0 | recv do1 |  | do1 |
| 63 | 0 | fail main put.after |  | do1 |
| 64 | 0 | send do1 sql |  | do1 |
| 65 | 0 | recv do1 |  | do1 |
| 66 | 0 | flushing do1 |  | do1 |
| 67 | 0 | landing do1 |  | do1 |
| 68 | 0 | send do1 query |  | do1 |
| 69 | 0 | recv do1 |  | do1 |
| 70 | 0 | flushing do1 |  | do1 |
| 71 | 0 | landing do1 |  | do1 |
| 72 | 0 | kill do1 |  | do1 |
| 73 | 0 | boot do1 do |  |  |
| 74 | 0 | send do1 apply |  | do1 |
| 75 | 0 | recv do1 |  | do1 |
| 76 | 0 | flushing do1 |  | do1 |
| 77 | 0 | landing do1 |  | do1 |
| 78 | 0 | audit do1 |  | do1 |
| 79 | 0 | kill do1 |  | do1 |
| 80 | 0 | boot do1 do |  |  |
| 81 | 0 | audit do1 |  | do1 |

### seed 9: crowd / fault / bulk 0 / lengthy

available 10/10、count 19/19、replay 3/3、compile 3/3、robust 5/5、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 15.5、丸ごと保存 14.501、保存待ち 12.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 import |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | settle do1 |  | do1 |
| 26 | 0 | fail main put.after |  | do1 |
| 27 | 0 | send do1 col.clear |  | do1 |
| 28 | 0 | recv do1 |  | do1 |
| 29 | 0 | flushing do1 | +room/0 +3806B | do1 |
| 30 | 0 | landing do1 |  | do1 |
| 31 | 0 | send do1 apply |  | do1 |
| 32 | 0 | recv do1 |  | do1 |
| 33 | 0 | flushing do1 |  | do1 |
| 34 | 0 | landing do1 |  | do1 |
| 35 | 0 | kill do1 |  | do1 |
| 36 | 0 | boot do1 do |  |  |
| 37 | 0 | send do1 undo |  | do1 |
| 38 | 0 | recv do1 |  | do1 |
| 39 | 0 | settle do1 |  | do1 |
| 40 | 0 | send do1 col.add |  | do1 |
| 41 | 0 | recv do1 |  | do1 |
| 42 | 0 | settle do1 |  | do1 |
| 43 | 0 | fail main get |  | do1 |
| 44 | 0 | send do1 cell |  | do1 |
| 45 | 0 | recv do1 |  | do1 |
| 46 | 0 | flushing do1 |  | do1 |
| 47 | 0 | landing do1 |  | do1 |
| 48 | 0 | send do1 col.add |  | do1 |
| 49 | 0 | recv do1 |  | do1 |
| 50 | 0 | flushing do1 |  | do1 |
| 51 | 0 | landing do1 |  | do1 |
| 52 | 0 | kill do1 |  | do1 |
| 53 | 0 | boot do1 do |  |  |
| 54 | 0 | send do1 window |  | do1 |
| 55 | 0 | recv do1 |  | do1 |
| 56 | 0 | settle do1 |  | do1 |
| 57 | 0 | flushing do1 |  | do1 |
| 58 | 0 | landing do1 |  | do1 |
| 59 | 0 | fail main put.after |  | do1 |
| 60 | 0 | send do1 row.del |  | do1 |
| 61 | 0 | recv do1 |  | do1 |
| 62 | 0 | flushing do1 |  | do1 |
| 63 | 0 | landing do1 |  | do1 |
| 64 | 0 | send do1 window |  | do1 |
| 65 | 0 | recv do1 |  | do1 |
| 66 | 0 | flushing do1 |  | do1 |
| 67 | 0 | landing do1 |  | do1 |
| 68 | 0 | kill do1 |  | do1 |
| 69 | 0 | boot do1 do |  |  |
| 70 | 0 | send do1 sql |  | do1 |
| 71 | 0 | recv do1 |  | do1 |
| 72 | 0 | settle do1 |  | do1 |
| 73 | 0 | flushing do1 |  | do1 |
| 74 | 0 | landing do1 |  | do1 |
| 75 | 0 | audit do1 |  | do1 |
| 76 | 0 | kill do1 |  | do1 |
| 77 | 0 | boot do1 do |  |  |
| 78 | 0 | audit do1 |  | do1 |

### seed 10: long / fault / bulk 0 / japanese

available 6/6、count 16/16、replay 2/2、compile 1/1、robust 1/1

費用 (GET 換算): 観測 3、丸ごと保存 3、保存待ち 0、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 exec |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | tick 3577 |  | do1 |
| 27 | 12.813 | kill do1 |  | do1 |
| 30 | 3577 | boot do1 do |  |  |
| 31 | 3577 | fail main put.after |  | do1 |
| 32 | 3577 | send do1 absorb |  | do1 |
| 33 | 3577 | recv do1 |  | do1 |
| 34 | 3577 | flushing do1 |  | do1 |
| 35 | 3577 | landing do1 |  | do1 |
| 36 | 3577 | send do1 sql |  | do1 |
| 37 | 3577 | recv do1 |  | do1 |
| 38 | 3577 | flushing do1 |  | do1 |
| 39 | 3577 | landing do1 |  | do1 |
| 40 | 3577 | kill do1 |  | do1 |
| 41 | 3577 | boot do1 do |  |  |
| 42 | 3577 | send do1 row.del |  | do1 |
| 43 | 3577 | recv do1 |  | do1 |
| 44 | 3577 | tick 9 |  | do1 |
| 46 | 3586 | send do1 row.add |  | do1 |
| 47 | 3586 | recv do1 |  | do1 |
| 48 | 3586 | tick 26 |  | do1 |
| 50 | 3589.813 | kill do1 |  | do1 |
| 53 | 3612 | boot do1 do |  |  |
| 54 | 3612 | fail main get |  | do1 |
| 55 | 3612 | send do1 redo |  | do1 |
| 56 | 3612 | recv do1 |  | do1 |
| 57 | 3612 | flushing do1 |  | do1 |
| 58 | 3612 | landing do1 |  | do1 |
| 59 | 3612 | send do1 row.add |  | do1 |
| 60 | 3612 | recv do1 |  | do1 |
| 61 | 3612 | flushing do1 |  | do1 |
| 62 | 3612 | landing do1 |  | do1 |
| 63 | 3612 | kill do1 |  | do1 |
| 64 | 3612 | boot do1 do |  |  |
| 65 | 3612 | send do1 absorb |  | do1 |
| 66 | 3612 | recv do1 |  | do1 |
| 67 | 3612 | tick 2715 |  | do1 |
| 69 | 6327 | fail main get |  | do1 |
| 70 | 6327 | send do1 page.add |  | do1 |
| 71 | 6327 | recv do1 |  | do1 |
| 72 | 6327 | flushing do1 |  | do1 |
| 73 | 6327 | landing do1 |  | do1 |
| 74 | 6327 | send do1 page.del |  | do1 |
| 75 | 6327 | recv do1 |  | do1 |
| 76 | 6327 | flushing do1 |  | do1 |
| 77 | 6327 | landing do1 |  | do1 |
| 78 | 6327 | kill do1 |  | do1 |
| 79 | 6327 | boot do1 do |  |  |
| 80 | 6327 | send do1 cell |  | do1 |
| 81 | 6327 | recv do1 |  | do1 |
| 82 | 6327 | tick 114 |  | do1 |
| 84 | 6441 | flushing do1 |  | do1 |
| 85 | 6441 | landing do1 |  | do1 |
| 86 | 6441 | audit do1 |  | do1 |
| 87 | 6441 | kill do1 |  | do1 |
| 88 | 6441 | boot do1 do |  |  |
| 89 | 6441 | audit do1 |  | do1 |

### seed 11: bulk / fault / bulk 0 / ascii

available 12/12、count 25/25、replay 4/4、compile 3/3、robust 5/5、writer 2/2、intact 4/4、durable 2/2

費用 (GET 換算): 観測 27、丸ごと保存 27、保存待ち 25、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 import |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | fail main put.after |  | do1 |
| 26 | 0 | send do1 import |  | do1 |
| 27 | 0 | recv do1 |  | do1 |
| 28 | 0 | flushing do1 | +room/0 +888B | do1 |
| 29 | 0 | landing do1 |  | do1 |
| 30 | 0 | send do1 meta |  | do1 |
| 31 | 0 | recv do1 |  | do1 |
| 32 | 0 | flushing do1 | +21B | do1 |
| 33 | 0 | landing do1 |  | do1 |
| 34 | 0 | kill do1 |  | do1 |
| 35 | 0 | boot do1 do |  |  |
| 36 | 0 | send do1 import |  | do1 |
| 37 | 0 | recv do1 |  | do1 |
| 38 | 0 | flushing do1 |  | do1 |
| 39 | 0 | landing do1 |  | do1 |
| 40 | 0 | send do1 leave |  | do1 |
| 41 | 0 | recv do1 |  | do1 |
| 42 | 0 | kill do1 |  | do1 |
| 43 | 0 | boot do1 do |  |  |
| 44 | 0 | fail main get |  | do1 |
| 45 | 0 | send do1 leave |  | do1 |
| 46 | 0 | recv do1 |  | do1 |
| 47 | 0 | flushing do1 |  | do1 |
| 48 | 0 | landing do1 |  | do1 |
| 49 | 0 | send do1 col.add |  | do1 |
| 50 | 0 | recv do1 |  | do1 |
| 51 | 0 | flushing do1 |  | do1 |
| 52 | 0 | landing do1 |  | do1 |
| 53 | 0 | kill do1 |  | do1 |
| 54 | 0 | boot do1 do |  |  |
| 55 | 0 | send do1 import |  | do1 |
| 56 | 0 | recv do1 |  | do1 |
| 57 | 0 | fail main put.after |  | do1 |
| 58 | 0 | send do1 sql |  | do1 |
| 59 | 0 | recv do1 |  | do1 |
| 60 | 0 | flushing do1 |  | do1 |
| 61 | 0 | landing do1 |  | do1 |
| 62 | 0 | send do1 window |  | do1 |
| 63 | 0 | recv do1 |  | do1 |
| 64 | 0 | flushing do1 |  | do1 |
| 65 | 0 | landing do1 |  | do1 |
| 66 | 0 | kill do1 |  | do1 |
| 67 | 0 | boot do1 do |  |  |
| 68 | 0 | send do1 page.del |  | do1 |
| 69 | 0 | recv do1 |  | do1 |
| 70 | 0 | flushing do1 |  | do1 |
| 71 | 0 | landing do1 |  | do1 |
| 72 | 0 | kill do1 |  | do1 |
| 73 | 0 | boot do1 do |  |  |
| 74 | 0 | flushing do1 |  | do1 |
| 75 | 0 | landing do1 |  | do1 |
| 76 | 0 | audit do1 |  | do1 |
| 77 | 0 | kill do1 |  | do1 |
| 78 | 0 | boot do1 do |  |  |
| 79 | 0 | audit do1 |  | do1 |

### seed 12: calm / rival / bulk 0 / ascii

available 13/13、count 29/29、replay 4/4、compile 3/3、robust 4/4、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 12.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 sql |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | send do1 import |  | do1 |
| 26 | 0 | recv do1 |  | do1 |
| 27 | 0 | boot do9 do |  | do1 |
| 28 | 0 | send do9 row.add |  | do1 do9 |
| 29 | 0 | recv do9 |  | do1 do9 |
| 30 | 0 | send do1 col.clear |  | do1 do9 |
| 31 | 0 | recv do1 |  | do1 do9 |
| 32 | 0 | hold main put |  | do1 do9 |
| 33 | 0 | flushing do1 |  | do1 do9 |
| 34 | 0 | flushing do9 |  | do1 do9 |
| 35 | 0 | landing do9 |  | do1 do9 |
| 36 | 0 | release arrive | +room/0 +752B | do1 do9 |
| 37 | 0 | landing do1 |  | do1 do9 |
| 38 | 0 | kill do9 |  | do1 do9 |
| 39 | 0 | kill do1 |  | do1 |
| 40 | 0 | boot do1 do |  |  |
| 41 | 0 | send do1 query |  | do1 |
| 42 | 0 | recv do1 |  | do1 |
| 43 | 0 | send do1 leave |  | do1 |
| 44 | 0 | recv do1 |  | do1 |
| 45 | 0 | send do1 page.del |  | do1 |
| 46 | 0 | recv do1 |  | do1 |
| 47 | 0 | send do1 sql |  | do1 |
| 48 | 0 | recv do1 |  | do1 |
| 49 | 0 | boot do9 do |  | do1 |
| 50 | 0 | send do9 leave |  | do1 do9 |
| 51 | 0 | recv do9 |  | do1 do9 |
| 52 | 0 | send do1 page.add |  | do1 do9 |
| 53 | 0 | recv do1 |  | do1 do9 |
| 54 | 0 | hold main put |  | do1 do9 |
| 55 | 0 | flushing do1 |  | do1 do9 |
| 56 | 0 | flushing do9 |  | do1 do9 |
| 57 | 0 | landing do9 |  | do1 do9 |
| 58 | 0 | release arrive |  | do1 do9 |
| 59 | 0 | landing do1 |  | do1 do9 |
| 60 | 0 | kill do9 |  | do1 do9 |
| 61 | 0 | kill do1 |  | do1 |
| 62 | 0 | boot do1 do |  |  |
| 63 | 0 | send do1 row.del |  | do1 |
| 64 | 0 | recv do1 |  | do1 |
| 65 | 0 | send do1 cell |  | do1 |
| 66 | 0 | recv do1 |  | do1 |
| 67 | 0 | boot do9 do |  | do1 |
| 68 | 0 | send do1 row.add |  | do1 do9 |
| 69 | 0 | recv do1 |  | do1 do9 |
| 70 | 0 | flushing do1 |  | do1 do9 |
| 71 | 0 | landing do1 |  | do1 do9 |
| 72 | 0 | send do9 sql |  | do1 do9 |
| 73 | 0 | recv do9 |  | do1 do9 |
| 74 | 0 | flushing do9 |  | do1 do9 |
| 75 | 0 | landing do9 |  | do1 do9 |
| 76 | 0 | send do1 col.clear |  | do1 do9 |
| 77 | 0 | recv do1 |  | do1 do9 |
| 78 | 0 | flushing do1 |  | do1 do9 |
| 79 | 0 | landing do1 |  | do1 do9 |
| 80 | 0 | kill do9 |  | do1 do9 |
| 81 | 0 | kill do1 |  | do1 |
| 82 | 0 | boot do1 do |  |  |
| 83 | 0 | send do1 col.name |  | do1 |
| 84 | 0 | recv do1 |  | do1 |
| 85 | 0 | send do1 col.clear |  | do1 |
| 86 | 0 | recv do1 |  | do1 |
| 87 | 0 | send do1 row.del |  | do1 |
| 88 | 0 | recv do1 |  | do1 |
| 89 | 0 | flushing do1 |  | do1 |
| 90 | 0 | landing do1 |  | do1 |
| 91 | 0 | audit do1 |  | do1 |
| 92 | 0 | kill do1 |  | do1 |
| 93 | 0 | boot do1 do |  |  |
| 94 | 0 | audit do1 |  | do1 |

### seed 13: crowd / rival / bulk 0 / japanese

available 14/14、count 32/32、replay 2/2、compile 2/2、robust 4/4、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 12.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 meta |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | settle do1 |  | do1 |
| 26 | 0 | flushing do1 | +room/0 +523B | do1 |
| 27 | 0 | landing do1 |  | do1 |
| 28 | 0 | boot do9 do |  | do1 |
| 29 | 0 | send do9 meta |  | do1 do9 |
| 30 | 0 | recv do9 |  | do1 do9 |
| 31 | 0 | flushing do9 |  | do1 do9 |
| 32 | 0 | landing do9 |  | do1 do9 |
| 33 | 0 | send do1 row.add |  | do1 do9 |
| 34 | 0 | recv do1 |  | do1 do9 |
| 35 | 0 | flushing do1 |  | do1 do9 |
| 36 | 0 | landing do1 |  | do1 do9 |
| 37 | 0 | kill do9 |  | do1 do9 |
| 38 | 0 | kill do1 |  | do1 |
| 39 | 0 | boot do1 do |  |  |
| 40 | 0 | send do1 col.del |  | do1 |
| 41 | 0 | recv do1 |  | do1 |
| 42 | 0 | settle do1 |  | do1 |
| 43 | 0 | send do1 sql |  | do1 |
| 44 | 0 | recv do1 |  | do1 |
| 45 | 0 | settle do1 |  | do1 |
| 46 | 0 | boot do9 do |  | do1 |
| 47 | 0 | send do9 row.clear |  | do1 do9 |
| 48 | 0 | recv do9 |  | do1 do9 |
| 49 | 0 | flushing do9 |  | do1 do9 |
| 50 | 0 | landing do9 |  | do1 do9 |
| 51 | 0 | send do1 page.add |  | do1 do9 |
| 52 | 0 | recv do1 |  | do1 do9 |
| 53 | 0 | flushing do1 |  | do1 do9 |
| 54 | 0 | landing do1 |  | do1 do9 |
| 55 | 0 | kill do9 |  | do1 do9 |
| 56 | 0 | kill do1 |  | do1 |
| 57 | 0 | boot do1 do |  |  |
| 58 | 0 | send do1 apply |  | do1 |
| 59 | 0 | recv do1 |  | do1 |
| 60 | 0 | settle do1 |  | do1 |
| 61 | 0 | flushing do1 |  | do1 |
| 62 | 0 | landing do1 |  | do1 |
| 63 | 0 | boot do9 do |  | do1 |
| 64 | 0 | send do9 meta |  | do1 do9 |
| 65 | 0 | recv do9 |  | do1 do9 |
| 66 | 0 | flushing do9 |  | do1 do9 |
| 67 | 0 | landing do9 |  | do1 do9 |
| 68 | 0 | send do1 col.del |  | do1 do9 |
| 69 | 0 | recv do1 |  | do1 do9 |
| 70 | 0 | flushing do1 |  | do1 do9 |
| 71 | 0 | landing do1 |  | do1 do9 |
| 72 | 0 | kill do9 |  | do1 do9 |
| 73 | 0 | kill do1 |  | do1 |
| 74 | 0 | boot do1 do |  |  |
| 75 | 0 | send do1 import |  | do1 |
| 76 | 0 | recv do1 |  | do1 |
| 77 | 0 | settle do1 |  | do1 |
| 78 | 0 | flushing do1 |  | do1 |
| 79 | 0 | landing do1 |  | do1 |
| 80 | 0 | audit do1 |  | do1 |
| 81 | 0 | kill do1 |  | do1 |
| 82 | 0 | boot do1 do |  |  |
| 83 | 0 | audit do1 |  | do1 |

### seed 14: long / rival / bulk 0 / ascii

available 14/14、count 40/40、replay 2/2、compile 1/1、robust 1/1

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 page.add |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | tick 88 |  | do1 |
| 27 | 12.813 | kill do1 |  | do1 |
| 30 | 88 | boot do1 do |  |  |
| 31 | 88 | boot do9 do |  | do1 |
| 32 | 88 | send do9 cell |  | do1 do9 |
| 33 | 88 | recv do9 |  | do1 do9 |
| 34 | 88 | flushing do9 |  | do1 do9 |
| 35 | 88 | landing do9 |  | do1 do9 |
| 36 | 88 | send do1 leave |  | do1 do9 |
| 37 | 88 | recv do1 |  | do1 do9 |
| 38 | 88 | flushing do1 |  | do1 do9 |
| 39 | 88 | landing do1 |  | do1 do9 |
| 40 | 88 | kill do9 |  | do1 do9 |
| 41 | 88 | kill do1 |  | do1 |
| 42 | 88 | boot do1 do |  |  |
| 43 | 88 | send do1 query |  | do1 |
| 44 | 88 | recv do1 |  | do1 |
| 45 | 88 | tick 33301 |  | do1 |
| 47 | 100.813 | kill do1 |  | do1 |
| 50 | 33389 | boot do1 do |  |  |
| 51 | 33389 | send do1 page.name |  | do1 |
| 52 | 33389 | recv do1 |  | do1 |
| 53 | 33389 | tick 69869 |  | do1 |
| 55 | 33401.813 | kill do1 |  | do1 |
| 58 | 103258 | boot do1 do |  |  |
| 59 | 103258 | boot do9 do |  | do1 |
| 60 | 103258 | send do9 col.name |  | do1 do9 |
| 61 | 103258 | recv do9 |  | do1 do9 |
| 62 | 103258 | flushing do9 |  | do1 do9 |
| 63 | 103258 | landing do9 |  | do1 do9 |
| 64 | 103258 | send do1 style |  | do1 do9 |
| 65 | 103258 | recv do1 |  | do1 do9 |
| 66 | 103258 | flushing do1 |  | do1 do9 |
| 67 | 103258 | landing do1 |  | do1 do9 |
| 68 | 103258 | kill do9 |  | do1 do9 |
| 69 | 103258 | kill do1 |  | do1 |
| 70 | 103258 | boot do1 do |  |  |
| 71 | 103258 | send do1 row.del |  | do1 |
| 72 | 103258 | recv do1 |  | do1 |
| 73 | 103258 | tick 40 |  | do1 |
| 75 | 103270.813 | kill do1 |  | do1 |
| 78 | 103298 | boot do1 do |  |  |
| 79 | 103298 | boot do9 do |  | do1 |
| 80 | 103298 | send do1 col.add |  | do1 do9 |
| 81 | 103298 | recv do1 |  | do1 do9 |
| 82 | 103298 | flushing do1 |  | do1 do9 |
| 83 | 103298 | landing do1 |  | do1 do9 |
| 84 | 103298 | send do9 page.add |  | do1 do9 |
| 85 | 103298 | recv do9 |  | do1 do9 |
| 86 | 103298 | flushing do9 |  | do1 do9 |
| 87 | 103298 | landing do9 |  | do1 do9 |
| 88 | 103298 | send do1 window |  | do1 do9 |
| 89 | 103298 | recv do1 |  | do1 do9 |
| 90 | 103298 | flushing do1 |  | do1 do9 |
| 91 | 103298 | landing do1 |  | do1 do9 |
| 92 | 103298 | kill do9 |  | do1 do9 |
| 93 | 103298 | kill do1 |  | do1 |
| 94 | 103298 | boot do1 do |  |  |
| 95 | 103298 | send do1 absorb |  | do1 |
| 96 | 103298 | recv do1 |  | do1 |
| 97 | 103298 | tick 40 |  | do1 |
| 99 | 103310.813 | kill do1 |  | do1 |
| 102 | 103338 | boot do1 do |  |  |
| 103 | 103338 | flushing do1 |  | do1 |
| 104 | 103338 | landing do1 |  | do1 |
| 105 | 103338 | audit do1 |  | do1 |
| 106 | 103338 | kill do1 |  | do1 |
| 107 | 103338 | boot do1 do |  |  |
| 108 | 103338 | audit do1 |  | do1 |

### seed 15: bulk / rival / bulk 0 / symbol

available 12/12、count 28/28、replay 3/3、compile 2/2、robust 3/3、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 12.5、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 publish |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | boot do9 do |  | do1 |
| 26 | 0 | send do9 row.add |  | do1 do9 |
| 27 | 0 | recv do9 |  | do1 do9 |
| 28 | 0 | send do1 page.del |  | do1 do9 |
| 29 | 0 | recv do1 |  | do1 do9 |
| 30 | 0 | hold main put |  | do1 do9 |
| 31 | 0 | flushing do1 |  | do1 do9 |
| 32 | 0 | flushing do9 |  | do1 do9 |
| 33 | 0 | landing do9 |  | do1 do9 |
| 34 | 0 | release arrive | +room/0 +495B | do1 do9 |
| 35 | 0 | landing do1 |  | do1 do9 |
| 36 | 0 | kill do9 |  | do1 do9 |
| 37 | 0 | kill do1 |  | do1 |
| 38 | 0 | boot do1 do |  |  |
| 39 | 0 | send do1 absorb |  | do1 |
| 40 | 0 | recv do1 |  | do1 |
| 41 | 0 | send do1 redo |  | do1 |
| 42 | 0 | recv do1 |  | do1 |
| 43 | 0 | flushing do1 |  | do1 |
| 44 | 0 | landing do1 |  | do1 |
| 45 | 0 | boot do9 do |  | do1 |
| 46 | 0 | send do9 row.del |  | do1 do9 |
| 47 | 0 | recv do9 |  | do1 do9 |
| 48 | 0 | flushing do9 |  | do1 do9 |
| 49 | 0 | landing do9 |  | do1 do9 |
| 50 | 0 | send do1 window |  | do1 do9 |
| 51 | 0 | recv do1 |  | do1 do9 |
| 52 | 0 | flushing do1 |  | do1 do9 |
| 53 | 0 | landing do1 |  | do1 do9 |
| 54 | 0 | kill do9 |  | do1 do9 |
| 55 | 0 | kill do1 |  | do1 |
| 56 | 0 | boot do1 do |  |  |
| 57 | 0 | send do1 exec |  | do1 |
| 58 | 0 | recv do1 |  | do1 |
| 59 | 0 | flushing do1 |  | do1 |
| 60 | 0 | landing do1 |  | do1 |
| 61 | 0 | boot do9 do |  | do1 |
| 62 | 0 | send do9 redo |  | do1 do9 |
| 63 | 0 | recv do9 |  | do1 do9 |
| 64 | 0 | flushing do9 |  | do1 do9 |
| 65 | 0 | landing do9 |  | do1 do9 |
| 66 | 0 | send do1 redo |  | do1 do9 |
| 67 | 0 | recv do1 |  | do1 do9 |
| 68 | 0 | flushing do1 |  | do1 do9 |
| 69 | 0 | landing do1 |  | do1 do9 |
| 70 | 0 | kill do9 |  | do1 do9 |
| 71 | 0 | kill do1 |  | do1 |
| 72 | 0 | boot do1 do |  |  |
| 73 | 0 | send do1 row.add |  | do1 |
| 74 | 0 | recv do1 |  | do1 |
| 75 | 0 | flushing do1 |  | do1 |
| 76 | 0 | landing do1 |  | do1 |
| 77 | 0 | audit do1 |  | do1 |
| 78 | 0 | kill do1 |  | do1 |
| 79 | 0 | boot do1 do |  |  |
| 80 | 0 | audit do1 |  | do1 |

### seed 16: calm / restart / bulk 0 / japanese

available 7/7、count 17/17、replay 3/3、compile 2/2、robust 2/2

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 row.add |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | send do1 col.clear |  | do1 |
| 26 | 0 | recv do1 |  | do1 |
| 27 | 0 | kill do1 |  | do1 |
| 28 | 0 | boot do1 do |  |  |
| 29 | 0 | send do1 col.name |  | do1 |
| 30 | 0 | recv do1 |  | do1 |
| 31 | 0 | flushing do1 |  | do1 |
| 32 | 0 | landing do1 |  | do1 |
| 33 | 0 | send do1 window |  | do1 |
| 34 | 0 | recv do1 |  | do1 |
| 35 | 0 | send do1 import |  | do1 |
| 36 | 0 | recv do1 |  | do1 |
| 37 | 0 | flushing do1 |  | do1 |
| 38 | 0 | landing do1 |  | do1 |
| 39 | 0 | send do1 page.copy |  | do1 |
| 40 | 0 | recv do1 |  | do1 |
| 41 | 0 | kill do1 |  | do1 |
| 42 | 0 | boot do1 do |  |  |
| 43 | 0 | send do1 col.name |  | do1 |
| 44 | 0 | recv do1 |  | do1 |
| 45 | 0 | send do1 col.name |  | do1 |
| 46 | 0 | recv do1 |  | do1 |
| 47 | 0 | send do1 absorb |  | do1 |
| 48 | 0 | recv do1 |  | do1 |
| 49 | 0 | send do1 row.clear |  | do1 |
| 50 | 0 | recv do1 |  | do1 |
| 51 | 0 | kill do1 |  | do1 |
| 52 | 0 | boot do1 do |  |  |
| 53 | 0 | send do1 query |  | do1 |
| 54 | 0 | recv do1 |  | do1 |
| 55 | 0 | flushing do1 |  | do1 |
| 56 | 0 | landing do1 |  | do1 |
| 57 | 0 | audit do1 |  | do1 |
| 58 | 0 | kill do1 |  | do1 |
| 59 | 0 | boot do1 do |  |  |
| 60 | 0 | audit do1 |  | do1 |

### seed 17: crowd / restart / bulk 0 / japanese

available 7/7、count 17/17、replay 2/2、compile 2/2、robust 2/2

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 leave |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | settle do1 |  | do1 |
| 26 | 0 | send do1 page.add |  | do1 |
| 27 | 0 | recv do1 |  | do1 |
| 28 | 0 | kill do1 |  | do1 |
| 29 | 0 | boot do1 do |  |  |
| 30 | 0 | send do1 window |  | do1 |
| 31 | 0 | recv do1 |  | do1 |
| 32 | 0 | settle do1 |  | do1 |
| 33 | 0 | send do1 col.name |  | do1 |
| 34 | 0 | recv do1 |  | do1 |
| 35 | 0 | settle do1 |  | do1 |
| 36 | 0 | send do1 page.copy |  | do1 |
| 37 | 0 | recv do1 |  | do1 |
| 38 | 0 | kill do1 |  | do1 |
| 39 | 0 | boot do1 do |  |  |
| 40 | 0 | send do1 page.add |  | do1 |
| 41 | 0 | recv do1 |  | do1 |
| 42 | 0 | settle do1 |  | do1 |
| 43 | 0 | send do1 apply |  | do1 |
| 44 | 0 | recv do1 |  | do1 |
| 45 | 0 | kill do1 |  | do1 |
| 46 | 0 | boot do1 do |  |  |
| 47 | 0 | send do1 exec |  | do1 |
| 48 | 0 | recv do1 |  | do1 |
| 49 | 0 | settle do1 |  | do1 |
| 50 | 0 | flushing do1 |  | do1 |
| 51 | 0 | landing do1 |  | do1 |
| 52 | 0 | audit do1 |  | do1 |
| 53 | 0 | kill do1 |  | do1 |
| 54 | 0 | boot do1 do |  |  |
| 55 | 0 | audit do1 |  | do1 |

### seed 18: long / restart / bulk 0 / ascii

available 11/11、count 29/29、replay 3/3、compile 2/2、robust 2/2

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 page.name |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | tick 3 |  | do1 |
| 27 | 3 | send do1 page.name |  | do1 |
| 28 | 3 | recv do1 |  | do1 |
| 29 | 3 | kill do1 |  | do1 |
| 30 | 3 | boot do1 do |  |  |
| 31 | 3 | send do1 undo |  | do1 |
| 32 | 3 | recv do1 |  | do1 |
| 33 | 3 | tick 36 |  | do1 |
| 35 | 15.813 | kill do1 |  | do1 |
| 38 | 39 | boot do1 do |  |  |
| 39 | 39 | send do1 col.name |  | do1 |
| 40 | 39 | recv do1 |  | do1 |
| 41 | 39 | tick 73558 |  | do1 |
| 43 | 51.813 | kill do1 |  | do1 |
| 46 | 73597 | boot do1 do |  |  |
| 47 | 73597 | send do1 cell |  | do1 |
| 48 | 73597 | recv do1 |  | do1 |
| 49 | 73597 | kill do1 |  | do1 |
| 50 | 73597 | boot do1 do |  |  |
| 51 | 73597 | send do1 row.clear |  | do1 |
| 52 | 73597 | recv do1 |  | do1 |
| 53 | 73597 | tick 75256 |  | do1 |
| 55 | 73609.813 | kill do1 |  | do1 |
| 58 | 148853 | boot do1 do |  |  |
| 59 | 148853 | send do1 col.clear |  | do1 |
| 60 | 148853 | recv do1 |  | do1 |
| 61 | 148853 | kill do1 |  | do1 |
| 62 | 148853 | boot do1 do |  |  |
| 63 | 148853 | send do1 page.del |  | do1 |
| 64 | 148853 | recv do1 |  | do1 |
| 65 | 148853 | tick 19 |  | do1 |
| 67 | 148865.813 | kill do1 |  | do1 |
| 70 | 148872 | boot do1 do |  |  |
| 71 | 148872 | flushing do1 |  | do1 |
| 72 | 148872 | landing do1 |  | do1 |
| 73 | 148872 | audit do1 |  | do1 |
| 74 | 148872 | kill do1 |  | do1 |
| 75 | 148872 | boot do1 do |  |  |
| 76 | 148872 | audit do1 |  | do1 |

### seed 19: bulk / restart / bulk 0 / ascii

available 8/8、count 22/22、replay 2/2、compile 1/1、robust 1/1

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 import |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | kill do1 |  | do1 |
| 26 | 0 | boot do1 do |  |  |
| 27 | 0 | send do1 col.clear |  | do1 |
| 28 | 0 | recv do1 |  | do1 |
| 29 | 0 | kill do1 |  | do1 |
| 30 | 0 | boot do1 do |  |  |
| 31 | 0 | send do1 row.add |  | do1 |
| 32 | 0 | recv do1 |  | do1 |
| 33 | 0 | flushing do1 |  | do1 |
| 34 | 0 | landing do1 |  | do1 |
| 35 | 0 | send do1 cell |  | do1 |
| 36 | 0 | recv do1 |  | do1 |
| 37 | 0 | flushing do1 |  | do1 |
| 38 | 0 | landing do1 |  | do1 |
| 39 | 0 | send do1 page.add |  | do1 |
| 40 | 0 | recv do1 |  | do1 |
| 41 | 0 | kill do1 |  | do1 |
| 42 | 0 | boot do1 do |  |  |
| 43 | 0 | send do1 absorb |  | do1 |
| 44 | 0 | recv do1 |  | do1 |
| 45 | 0 | kill do1 |  | do1 |
| 46 | 0 | boot do1 do |  |  |
| 47 | 0 | send do1 page.name |  | do1 |
| 48 | 0 | recv do1 |  | do1 |
| 49 | 0 | kill do1 |  | do1 |
| 50 | 0 | boot do1 do |  |  |
| 51 | 0 | send do1 absorb |  | do1 |
| 52 | 0 | recv do1 |  | do1 |
| 53 | 0 | flushing do1 |  | do1 |
| 54 | 0 | landing do1 |  | do1 |
| 55 | 0 | flushing do1 |  | do1 |
| 56 | 0 | landing do1 |  | do1 |
| 57 | 0 | audit do1 |  | do1 |
| 58 | 0 | kill do1 |  | do1 |
| 59 | 0 | boot do1 do |  |  |
| 60 | 0 | audit do1 |  | do1 |

### seed 20: calm / none / bulk 1 / japanese

available 106/106、count 139/139、replay 40/40、compile 38/38、robust 71/71、writer 11/11、intact 23/23、durable 11/11

費用 (GET 換算): 観測 139.226、丸ごと保存 139.226、保存待ち 137.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 absorb |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | flushing do1 | +room/0 +495B | do1 |
| 26 | 0 | landing do1 |  | do1 |
| 27 | 0 | send do1 import |  | do1 |
| 28 | 0 | recv do1 |  | do1 |
| 29 | 0 | flushing do1 |  | do1 |
| 30 | 0 | landing do1 |  | do1 |
| 31 | 0 | send do1 absorb |  | do1 |
| 32 | 0 | recv do1 |  | do1 |
| 33 | 0 | flushing do1 |  | do1 |
| 34 | 0 | landing do1 |  | do1 |
| 35 | 0 | send do1 row.del |  | do1 |
| 36 | 0 | recv do1 |  | do1 |
| 37 | 0 | flushing do1 |  | do1 |
| 38 | 0 | landing do1 |  | do1 |
| 39 | 0 | send do1 row.clear |  | do1 |
| 40 | 0 | recv do1 |  | do1 |
| 41 | 0 | flushing do1 |  | do1 |
| 42 | 0 | landing do1 |  | do1 |
| 43 | 0 | send do1 absorb |  | do1 |
| 44 | 0 | recv do1 |  | do1 |
| 45 | 0 | flushing do1 |  | do1 |
| 46 | 0 | landing do1 |  | do1 |
| 47 | 0 | send do1 absorb |  | do1 |
| 48 | 0 | recv do1 |  | do1 |
| 49 | 0 | flushing do1 |  | do1 |
| 50 | 0 | landing do1 |  | do1 |
| 51 | 0 | send do1 absorb |  | do1 |
| 52 | 0 | recv do1 |  | do1 |
| 53 | 0 | flushing do1 |  | do1 |
| 54 | 0 | landing do1 |  | do1 |
| 55 | 0 | send do1 import |  | do1 |
| 56 | 0 | recv do1 |  | do1 |
| 57 | 0 | flushing do1 | +146213B | do1 |
| 58 | 0 | landing do1 |  | do1 |
| 59 | 0 | send do1 apply |  | do1 |
| 60 | 0 | recv do1 |  | do1 |
| 61 | 0 | flushing do1 |  | do1 |
| 62 | 0 | landing do1 |  | do1 |
| 63 | 0 | send do1 absorb |  | do1 |
| 64 | 0 | recv do1 |  | do1 |
| 65 | 0 | flushing do1 |  | do1 |
| 66 | 0 | landing do1 |  | do1 |
| 67 | 0 | send do1 absorb |  | do1 |
| 68 | 0 | recv do1 |  | do1 |
| 69 | 0 | flushing do1 |  | do1 |
| 70 | 0 | landing do1 |  | do1 |
| 71 | 0 | send do1 absorb |  | do1 |
| 72 | 0 | recv do1 |  | do1 |
| 73 | 0 | flushing do1 |  | do1 |
| 74 | 0 | landing do1 |  | do1 |
| 75 | 0 | send do1 import |  | do1 |
| 76 | 0 | recv do1 |  | do1 |
| 77 | 0 | flushing do1 | +155615B | do1 |
| 78 | 0 | landing do1 |  | do1 |
| 79 | 0 | send do1 cell |  | do1 |
| 80 | 0 | recv do1 |  | do1 |
| 81 | 0 | flushing do1 |  | do1 |
| 82 | 0 | landing do1 |  | do1 |
| 83 | 0 | send do1 absorb |  | do1 |
| 84 | 0 | recv do1 |  | do1 |
| 85 | 0 | flushing do1 |  | do1 |
| 86 | 0 | landing do1 |  | do1 |
| 87 | 0 | send do1 absorb |  | do1 |
| 88 | 0 | recv do1 |  | do1 |
| 89 | 0 | flushing do1 |  | do1 |
| 90 | 0 | landing do1 |  | do1 |
| 91 | 0 | send do1 absorb |  | do1 |
| 92 | 0 | recv do1 |  | do1 |
| 93 | 0 | flushing do1 |  | do1 |
| 94 | 0 | landing do1 |  | do1 |
| 95 | 0 | send do1 row.clear |  | do1 |
| 96 | 0 | recv do1 |  | do1 |
| 97 | 0 | flushing do1 |  | do1 |
| 98 | 0 | landing do1 |  | do1 |
| 99 | 0 | send do1 absorb |  | do1 |
| 100 | 0 | recv do1 |  | do1 |
| 101 | 0 | flushing do1 |  | do1 |
| 102 | 0 | landing do1 |  | do1 |
| 103 | 0 | send do1 query |  | do1 |
| 104 | 0 | recv do1 |  | do1 |
| 105 | 0 | flushing do1 |  | do1 |
| 106 | 0 | landing do1 |  | do1 |
| 107 | 0 | send do1 import |  | do1 |
| 108 | 0 | recv do1 |  | do1 |
| 109 | 0 | flushing do1 | +63940B | do1 |
| 110 | 0 | landing do1 |  | do1 |
| 111 | 0 | send do1 absorb |  | do1 |
| 112 | 0 | recv do1 |  | do1 |
| 113 | 0 | flushing do1 |  | do1 |
| 114 | 0 | landing do1 |  | do1 |
| 115 | 0 | send do1 import |  | do1 |
| 116 | 0 | recv do1 |  | do1 |
| 117 | 0 | flushing do1 | +193265B | do1 |
| 118 | 0 | landing do1 |  | do1 |
| 119 | 0 | send do1 redo |  | do1 |
| 120 | 0 | recv do1 |  | do1 |
| 121 | 0 | flushing do1 |  | do1 |
| 122 | 0 | landing do1 |  | do1 |
| 123 | 0 | send do1 page.add |  | do1 |
| 124 | 0 | recv do1 |  | do1 |
| 125 | 0 | flushing do1 | +76B | do1 |
| 126 | 0 | landing do1 |  | do1 |
| 127 | 0 | send do1 import |  | do1 |
| 128 | 0 | recv do1 |  | do1 |
| 129 | 0 | flushing do1 | +95481B | do1 |
| 130 | 0 | landing do1 |  | do1 |
| 131 | 0 | send do1 col.add |  | do1 |
| 132 | 0 | recv do1 |  | do1 |
| 133 | 0 | flushing do1 | +41B | do1 |
| 134 | 0 | landing do1 |  | do1 |
| 135 | 0 | send do1 row.add |  | do1 |
| 136 | 0 | recv do1 |  | do1 |
| 137 | 0 | flushing do1 | +15053B | do1 |
| 138 | 0 | landing do1 |  | do1 |
| 139 | 0 | send do1 absorb |  | do1 |
| 140 | 0 | recv do1 |  | do1 |
| 141 | 0 | flushing do1 |  | do1 |
| 142 | 0 | landing do1 |  | do1 |
| 143 | 0 | send do1 import |  | do1 |
| 144 | 0 | recv do1 |  | do1 |
| 145 | 0 | flushing do1 | +407847B | do1 |
| 146 | 0 | landing do1 |  | do1 |
| 147 | 0 | send do1 style |  | do1 |
| 148 | 0 | recv do1 |  | do1 |
| 149 | 0 | send do1 row.add |  | do1 |
| 150 | 0 | recv do1 |  | do1 |
| 151 | 0 | send do1 row.add |  | do1 |
| 152 | 0 | recv do1 |  | do1 |
| 153 | 0 | send do1 col.clear |  | do1 |
| 154 | 0 | recv do1 |  | do1 |
| 155 | 0 | send do1 style |  | do1 |
| 156 | 0 | recv do1 |  | do1 |
| 157 | 0 | send do1 meta |  | do1 |
| 158 | 0 | recv do1 |  | do1 |
| 159 | 0 | send do1 apply |  | do1 |
| 160 | 0 | recv do1 |  | do1 |
| 161 | 0 | flushing do1 | +16093B | do1 |
| 162 | 0 | landing do1 |  | do1 |
| 163 | 0 | flushing do1 |  | do1 |
| 164 | 0 | landing do1 |  | do1 |
| 165 | 0 | audit do1 |  | do1 |
| 166 | 0 | kill do1 |  | do1 |
| 167 | 0 | boot do1 do |  |  |
| 168 | 0 | audit do1 |  | do1 |

### seed 40: calm / none / bulk 2 / japanese

available 129/129、count 170/170、replay 51/51、compile 49/49、robust 88/88、writer 11/11、intact 23/23、durable 11/11

費用 (GET 換算): 観測 140.902、丸ごと保存 141.051、保存待ち 137.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 absorb |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | flushing do1 | +room/0 +495B | do1 |
| 26 | 0 | landing do1 |  | do1 |
| 27 | 0 | send do1 absorb |  | do1 |
| 28 | 0 | recv do1 |  | do1 |
| 29 | 0 | flushing do1 |  | do1 |
| 30 | 0 | landing do1 |  | do1 |
| 31 | 0 | send do1 absorb |  | do1 |
| 32 | 0 | recv do1 |  | do1 |
| 33 | 0 | flushing do1 |  | do1 |
| 34 | 0 | landing do1 |  | do1 |
| 35 | 0 | send do1 redo |  | do1 |
| 36 | 0 | recv do1 |  | do1 |
| 37 | 0 | flushing do1 |  | do1 |
| 38 | 0 | landing do1 |  | do1 |
| 39 | 0 | send do1 absorb |  | do1 |
| 40 | 0 | recv do1 |  | do1 |
| 41 | 0 | flushing do1 |  | do1 |
| 42 | 0 | landing do1 |  | do1 |
| 43 | 0 | send do1 import |  | do1 |
| 44 | 0 | recv do1 |  | do1 |
| 45 | 0 | flushing do1 | +406578B | do1 |
| 46 | 0 | landing do1 |  | do1 |
| 47 | 0 | send do1 row.add |  | do1 |
| 48 | 0 | recv do1 |  | do1 |
| 49 | 0 | flushing do1 | +125562B | do1 |
| 50 | 0 | landing do1 |  | do1 |
| 51 | 0 | send do1 absorb |  | do1 |
| 52 | 0 | recv do1 |  | do1 |
| 53 | 0 | flushing do1 | +747583B | do1 |
| 54 | 0 | landing do1 |  | do1 |
| 55 | 0 | send do1 absorb |  | do1 |
| 56 | 0 | recv do1 |  | do1 |
| 57 | 0 | flushing do1 |  | do1 |
| 58 | 0 | landing do1 |  | do1 |
| 59 | 0 | send do1 import |  | do1 |
| 60 | 0 | recv do1 |  | do1 |
| 61 | 0 | flushing do1 | +212741B | do1 |
| 62 | 0 | landing do1 |  | do1 |
| 63 | 0 | send do1 import |  | do1 |
| 64 | 0 | recv do1 |  | do1 |
| 65 | 0 | flushing do1 | +166165B | do1 |
| 66 | 0 | landing do1 |  | do1 |
| 67 | 0 | send do1 absorb |  | do1 |
| 68 | 0 | recv do1 |  | do1 |
| 69 | 0 | flushing do1 |  | do1 |
| 70 | 0 | landing do1 |  | do1 |
| 71 | 0 | send do1 import |  | do1 |
| 72 | 0 | recv do1 |  | do1 |
| 73 | 0 | flushing do1 | +104486B | do1 |
| 74 | 0 | landing do1 |  | do1 |
| 75 | 0 | send do1 absorb |  | do1 |
| 76 | 0 | recv do1 |  | do1 |
| 77 | 0 | flushing do1 |  | do1 |
| 78 | 0 | landing do1 |  | do1 |
| 79 | 0 | send do1 redo |  | do1 |
| 80 | 0 | recv do1 |  | do1 |
| 81 | 0 | flushing do1 |  | do1 |
| 82 | 0 | landing do1 |  | do1 |
| 83 | 0 | send do1 import |  | do1 |
| 84 | 0 | recv do1 |  | do1 |
| 85 | 0 | flushing do1 |  | do1 |
| 86 | 0 | landing do1 |  | do1 |
| 87 | 0 | send do1 import |  | do1 |
| 88 | 0 | recv do1 |  | do1 |
| 89 | 0 | flushing do1 | +44381B | do1 |
| 90 | 0 | landing do1 |  | do1 |
| 91 | 0 | send do1 style |  | do1 |
| 92 | 0 | recv do1 |  | do1 |
| 93 | 0 | flushing do1 |  | do1 |
| 94 | 0 | landing do1 |  | do1 |
| 95 | 0 | send do1 window |  | do1 |
| 96 | 0 | recv do1 |  | do1 |
| 97 | 0 | flushing do1 |  | do1 |
| 98 | 0 | landing do1 |  | do1 |
| 99 | 0 | send do1 absorb |  | do1 |
| 100 | 0 | recv do1 |  | do1 |
| 101 | 0 | flushing do1 |  | do1 |
| 102 | 0 | landing do1 |  | do1 |
| 103 | 0 | send do1 absorb |  | do1 |
| 104 | 0 | recv do1 |  | do1 |
| 105 | 0 | flushing do1 |  | do1 |
| 106 | 0 | landing do1 |  | do1 |
| 107 | 0 | send do1 absorb |  | do1 |
| 108 | 0 | recv do1 |  | do1 |
| 109 | 0 | flushing do1 |  | do1 |
| 110 | 0 | landing do1 |  | do1 |
| 111 | 0 | send do1 absorb |  | do1 |
| 112 | 0 | recv do1 |  | do1 |
| 113 | 0 | flushing do1 |  | do1 |
| 114 | 0 | landing do1 |  | do1 |
| 115 | 0 | send do1 absorb |  | do1 |
| 116 | 0 | recv do1 |  | do1 |
| 117 | 0 | flushing do1 |  | do1 |
| 118 | 0 | landing do1 |  | do1 |
| 119 | 0 | send do1 absorb |  | do1 |
| 120 | 0 | recv do1 |  | do1 |
| 121 | 0 | flushing do1 |  | do1 |
| 122 | 0 | landing do1 |  | do1 |
| 123 | 0 | send do1 absorb |  | do1 |
| 124 | 0 | recv do1 |  | do1 |
| 125 | 0 | flushing do1 |  | do1 |
| 126 | 0 | landing do1 |  | do1 |
| 127 | 0 | send do1 absorb |  | do1 |
| 128 | 0 | recv do1 |  | do1 |
| 129 | 0 | flushing do1 |  | do1 |
| 130 | 0 | landing do1 |  | do1 |
| 131 | 0 | send do1 absorb |  | do1 |
| 132 | 0 | recv do1 |  | do1 |
| 133 | 0 | flushing do1 |  | do1 |
| 134 | 0 | landing do1 |  | do1 |
| 135 | 0 | send do1 import |  | do1 |
| 136 | 0 | recv do1 |  | do1 |
| 137 | 0 | flushing do1 | +room/1 +562545B | do1 |
| 138 | 0 | landing do1 |  | do1 |
| 139 | 0 | send do1 import |  | do1 |
| 140 | 0 | recv do1 |  | do1 |
| 141 | 0 | flushing do1 |  | do1 |
| 142 | 0 | landing do1 |  | do1 |
| 143 | 0 | send do1 page.copy |  | do1 |
| 144 | 0 | recv do1 |  | do1 |
| 145 | 0 | flushing do1 |  | do1 |
| 146 | 0 | landing do1 |  | do1 |
| 147 | 0 | send do1 import |  | do1 |
| 148 | 0 | recv do1 |  | do1 |
| 149 | 0 | flushing do1 | +3723761B | do1 |
| 150 | 0 | landing do1 |  | do1 |
| 151 | 0 | send do1 absorb |  | do1 |
| 152 | 0 | recv do1 |  | do1 |
| 153 | 0 | flushing do1 |  | do1 |
| 154 | 0 | landing do1 |  | do1 |
| 155 | 0 | send do1 absorb |  | do1 |
| 156 | 0 | recv do1 |  | do1 |
| 157 | 0 | flushing do1 |  | do1 |
| 158 | 0 | landing do1 |  | do1 |
| 159 | 0 | send do1 absorb |  | do1 |
| 160 | 0 | recv do1 |  | do1 |
| 161 | 0 | flushing do1 |  | do1 |
| 162 | 0 | landing do1 |  | do1 |
| 163 | 0 | send do1 col.del |  | do1 |
| 164 | 0 | recv do1 |  | do1 |
| 165 | 0 | flushing do1 |  | do1 |
| 166 | 0 | landing do1 |  | do1 |
| 167 | 0 | send do1 import |  | do1 |
| 168 | 0 | recv do1 |  | do1 |
| 169 | 0 | flushing do1 | +4551936B | do1 |
| 170 | 0 | landing do1 |  | do1 |
| 171 | 0 | send do1 window |  | do1 |
| 172 | 0 | recv do1 |  | do1 |
| 173 | 0 | send do1 absorb |  | do1 |
| 174 | 0 | recv do1 |  | do1 |
| 175 | 0 | send do1 undo |  | do1 |
| 176 | 0 | recv do1 |  | do1 |
| 177 | 0 | send do1 publish |  | do1 |
| 178 | 0 | recv do1 |  | do1 |
| 179 | 0 | send do1 publish |  | do1 |
| 180 | 0 | recv do1 |  | do1 |
| 181 | 0 | send do1 page.copy |  | do1 |
| 182 | 0 | recv do1 |  | do1 |
| 183 | 0 | send do1 undo |  | do1 |
| 184 | 0 | recv do1 |  | do1 |
| 185 | 0 | send do1 row.del |  | do1 |
| 186 | 0 | recv do1 |  | do1 |
| 187 | 0 | send do1 col.name |  | do1 |
| 188 | 0 | recv do1 |  | do1 |
| 189 | 0 | send do1 apply |  | do1 |
| 190 | 0 | recv do1 |  | do1 |
| 191 | 0 | send do1 col.del |  | do1 |
| 192 | 0 | recv do1 |  | do1 |
| 193 | 0 | send do1 apply |  | do1 |
| 194 | 0 | recv do1 |  | do1 |
| 195 | 0 | flushing do1 |  | do1 |
| 196 | 0 | landing do1 |  | do1 |
| 197 | 0 | flushing do1 |  | do1 |
| 198 | 0 | landing do1 |  | do1 |
| 199 | 0 | audit do1 |  | do1 |
| 200 | 0 | kill do1 |  | do1 |
| 201 | 0 | boot do1 do |  |  |
| 202 | 0 | audit do1 |  | do1 |
