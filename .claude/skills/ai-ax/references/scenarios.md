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
| 17 | 0 | send do1 page.add |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | send do1 sql |  | do1 |
| 20 | 0 | recv do1 |  | do1 |
| 21 | 0 | send do1 col.clear |  | do1 |
| 22 | 0 | recv do1 |  | do1 |
| 23 | 0 | flushing do1 | +room/0 +398B | do1 |
| 24 | 0 | landing do1 |  | do1 |
| 25 | 0 | send do1 row.clear |  | do1 |
| 26 | 0 | recv do1 |  | do1 |
| 27 | 0 | send do1 window |  | do1 |
| 28 | 0 | recv do1 |  | do1 |
| 29 | 0 | send do1 absorb |  | do1 |
| 30 | 0 | recv do1 |  | do1 |
| 31 | 0 | send do1 leave |  | do1 |
| 32 | 0 | recv do1 |  | do1 |
| 33 | 0 | send do1 page.copy |  | do1 |
| 34 | 0 | recv do1 |  | do1 |
| 35 | 0 | send do1 redo |  | do1 |
| 36 | 0 | recv do1 |  | do1 |
| 37 | 0 | send do1 style |  | do1 |
| 38 | 0 | recv do1 |  | do1 |
| 39 | 0 | send do1 cell |  | do1 |
| 40 | 0 | recv do1 |  | do1 |
| 41 | 0 | flushing do1 | +149B | do1 |
| 42 | 0 | landing do1 |  | do1 |
| 43 | 0 | audit do1 |  | do1 |
| 44 | 0 | kill do1 |  | do1 |
| 45 | 0 | boot do1 do |  |  |
| 46 | 0 | audit do1 |  | do1 |

### seed 1: crowd / none / bulk 0 / symbol

available 9/9、count 13/13、replay 2/2、compile 5/5、robust 6/6、writer 1/1、intact 3/3、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 12.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 page.copy |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | settle do1 |  | do1 |
| 20 | 0 | send do1 leave |  | do1 |
| 21 | 0 | recv do1 |  | do1 |
| 22 | 0 | settle do1 |  | do1 |
| 23 | 0 | send do1 meta |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | settle do1 |  | do1 |
| 26 | 0 | send do1 absorb |  | do1 |
| 27 | 0 | recv do1 |  | do1 |
| 28 | 0 | settle do1 |  | do1 |
| 29 | 0 | send do1 leave |  | do1 |
| 30 | 0 | recv do1 |  | do1 |
| 31 | 0 | settle do1 |  | do1 |
| 32 | 0 | flushing do1 | +room/0 +542B | do1 |
| 33 | 0 | landing do1 |  | do1 |
| 34 | 0 | audit do1 |  | do1 |
| 35 | 0 | kill do1 |  | do1 |
| 36 | 0 | boot do1 do |  |  |
| 37 | 0 | audit do1 |  | do1 |

### seed 2: long / none / bulk 0 / lengthy

available 8/8、count 22/22、replay 2/2、compile 1/1、robust 1/1

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 col.clear |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | tick 94 |  | do1 |
| 21 | 12.813 | kill do1 |  | do1 |
| 24 | 94 | boot do1 do |  |  |
| 25 | 94 | send do1 absorb |  | do1 |
| 26 | 94 | recv do1 |  | do1 |
| 27 | 94 | tick 110 |  | do1 |
| 29 | 106.813 | kill do1 |  | do1 |
| 32 | 204 | boot do1 do |  |  |
| 33 | 204 | send do1 echo.style |  | do1 |
| 34 | 204 | recv do1 |  | do1 |
| 35 | 204 | tick 48 |  | do1 |
| 37 | 216.813 | kill do1 |  | do1 |
| 40 | 252 | boot do1 do |  |  |
| 41 | 252 | send do1 style |  | do1 |
| 42 | 252 | recv do1 |  | do1 |
| 43 | 252 | tick 82 |  | do1 |
| 45 | 264.813 | kill do1 |  | do1 |
| 48 | 334 | boot do1 do |  |  |
| 49 | 334 | send do1 row.del |  | do1 |
| 50 | 334 | recv do1 |  | do1 |
| 51 | 334 | tick 69 |  | do1 |
| 53 | 346.813 | kill do1 |  | do1 |
| 56 | 403 | boot do1 do |  |  |
| 57 | 403 | flushing do1 |  | do1 |
| 58 | 403 | landing do1 |  | do1 |
| 59 | 403 | audit do1 |  | do1 |
| 60 | 403 | kill do1 |  | do1 |
| 61 | 403 | boot do1 do |  |  |
| 62 | 403 | audit do1 |  | do1 |

### seed 3: bulk / none / bulk 0 / ascii

available 10/10、count 19/19、replay 3/3、compile 2/2、robust 4/4、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 12.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 meta |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | flushing do1 | +room/0 +421B | do1 |
| 20 | 0 | landing do1 |  | do1 |
| 21 | 0 | send do1 absorb |  | do1 |
| 22 | 0 | recv do1 |  | do1 |
| 23 | 0 | flushing do1 |  | do1 |
| 24 | 0 | landing do1 |  | do1 |
| 25 | 0 | kill do1 |  | do1 |
| 26 | 0 | boot do1 do |  |  |
| 27 | 0 | send do1 absorb |  | do1 |
| 28 | 0 | recv do1 |  | do1 |
| 29 | 0 | flushing do1 |  | do1 |
| 30 | 0 | landing do1 |  | do1 |
| 31 | 0 | send do1 style |  | do1 |
| 32 | 0 | recv do1 |  | do1 |
| 33 | 0 | kill do1 |  | do1 |
| 34 | 0 | boot do1 do |  |  |
| 35 | 0 | send do1 col.add |  | do1 |
| 36 | 0 | recv do1 |  | do1 |
| 37 | 0 | flushing do1 |  | do1 |
| 38 | 0 | landing do1 |  | do1 |
| 39 | 0 | flushing do1 |  | do1 |
| 40 | 0 | landing do1 |  | do1 |
| 41 | 0 | audit do1 |  | do1 |
| 42 | 0 | kill do1 |  | do1 |
| 43 | 0 | boot do1 do |  |  |
| 44 | 0 | audit do1 |  | do1 |

### seed 4: calm / crash / bulk 0 / symbol

available 7/7、count 17/17、replay 3/3、compile 2/2、robust 2/2

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 page.del |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | send do1 sql |  | do1 |
| 20 | 0 | recv do1 |  | do1 |
| 21 | 0 | hold main put |  | do1 |
| 22 | 0 | flushing do1 |  | do1 |
| 23 | 0 | kill do1 |  | do1 |
| 24 | 0 | release arrive | +room/0 +398B |  |
| 25 | 0 | boot do1 do |  |  |
| 26 | 0 | send do1 page.name |  | do1 |
| 27 | 0 | recv do1 |  | do1 |
| 28 | 0 | send do1 echo.style |  | do1 |
| 29 | 0 | recv do1 |  | do1 |
| 30 | 0 | send do1 exec |  | do1 |
| 31 | 0 | recv do1 |  | do1 |
| 32 | 0 | flushing do1 |  | do1 |
| 33 | 0 | landing do1 |  | do1 |
| 34 | 0 | send do1 absorb |  | do1 |
| 35 | 0 | recv do1 |  | do1 |
| 36 | 0 | flushing do1 |  | do1 |
| 37 | 0 | landing do1 |  | do1 |
| 38 | 0 | send do1 style |  | do1 |
| 39 | 0 | recv do1 |  | do1 |
| 40 | 0 | hold main put |  | do1 |
| 41 | 0 | flushing do1 |  | do1 |
| 42 | 0 | kill do1 |  | do1 |
| 43 | 0 | release lose |  |  |
| 44 | 0 | boot do1 do |  |  |
| 45 | 0 | send do1 col.name |  | do1 |
| 46 | 0 | recv do1 |  | do1 |
| 47 | 0 | send do1 col.del |  | do1 |
| 48 | 0 | recv do1 |  | do1 |
| 49 | 0 | send do1 absorb |  | do1 |
| 50 | 0 | recv do1 |  | do1 |
| 51 | 0 | flushing do1 |  | do1 |
| 52 | 0 | landing do1 |  | do1 |
| 53 | 0 | send do1 style |  | do1 |
| 54 | 0 | recv do1 |  | do1 |
| 55 | 0 | hold main put |  | do1 |
| 56 | 0 | flushing do1 |  | do1 |
| 57 | 0 | kill do1 |  | do1 |
| 58 | 0 | release arrive |  |  |
| 59 | 0 | boot do1 do |  |  |
| 60 | 0 | send do1 query |  | do1 |
| 61 | 0 | recv do1 |  | do1 |
| 62 | 0 | send do1 col.del |  | do1 |
| 63 | 0 | recv do1 |  | do1 |
| 64 | 0 | send do1 cell |  | do1 |
| 65 | 0 | recv do1 |  | do1 |
| 66 | 0 | flushing do1 |  | do1 |
| 67 | 0 | landing do1 |  | do1 |
| 68 | 0 | flushing do1 |  | do1 |
| 69 | 0 | landing do1 |  | do1 |
| 70 | 0 | audit do1 |  | do1 |
| 71 | 0 | kill do1 |  | do1 |
| 72 | 0 | boot do1 do |  |  |
| 73 | 0 | audit do1 |  | do1 |

### seed 5: crowd / crash / bulk 0 / lengthy

available 7/7、count 17/17、replay 2/2、compile 2/2、robust 2/2

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 page.add |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | settle do1 |  | do1 |
| 20 | 0 | send do1 publish |  | do1 |
| 21 | 0 | recv do1 |  | do1 |
| 22 | 0 | hold main put |  | do1 |
| 23 | 0 | flushing do1 |  | do1 |
| 24 | 0 | kill do1 |  | do1 |
| 25 | 0 | release lose |  |  |
| 26 | 0 | boot do1 do |  |  |
| 27 | 0 | send do1 sql |  | do1 |
| 28 | 0 | recv do1 |  | do1 |
| 29 | 0 | settle do1 |  | do1 |
| 30 | 0 | send do1 meta |  | do1 |
| 31 | 0 | recv do1 |  | do1 |
| 32 | 0 | settle do1 |  | do1 |
| 33 | 0 | send do1 page.copy |  | do1 |
| 34 | 0 | recv do1 |  | do1 |
| 35 | 0 | hold main put |  | do1 |
| 36 | 0 | flushing do1 |  | do1 |
| 37 | 0 | kill do1 |  | do1 |
| 38 | 0 | release lose |  |  |
| 39 | 0 | boot do1 do |  |  |
| 40 | 0 | send do1 exec |  | do1 |
| 41 | 0 | recv do1 |  | do1 |
| 42 | 0 | settle do1 |  | do1 |
| 43 | 0 | send do1 import |  | do1 |
| 44 | 0 | recv do1 |  | do1 |
| 45 | 0 | hold main put |  | do1 |
| 46 | 0 | flushing do1 |  | do1 |
| 47 | 0 | kill do1 |  | do1 |
| 48 | 0 | release lose |  |  |
| 49 | 0 | boot do1 do |  |  |
| 50 | 0 | send do1 exec |  | do1 |
| 51 | 0 | recv do1 |  | do1 |
| 52 | 0 | settle do1 |  | do1 |
| 53 | 0 | flushing do1 |  | do1 |
| 54 | 0 | landing do1 |  | do1 |
| 55 | 0 | audit do1 |  | do1 |
| 56 | 0 | kill do1 |  | do1 |
| 57 | 0 | boot do1 do |  |  |
| 58 | 0 | audit do1 |  | do1 |

### seed 6: long / crash / bulk 0 / ascii

available 11/11、count 31/31、replay 2/2、compile 1/1、robust 1/1

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 row.clear |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | tick 63776 |  | do1 |
| 21 | 12.813 | kill do1 |  | do1 |
| 24 | 63776 | boot do1 do |  |  |
| 25 | 63776 | send do1 query |  | do1 |
| 26 | 63776 | recv do1 |  | do1 |
| 27 | 63776 | hold main put |  | do1 |
| 28 | 63776 | flushing do1 |  | do1 |
| 29 | 63776 | kill do1 |  | do1 |
| 30 | 63776 | release arrive |  |  |
| 31 | 63776 | boot do1 do |  |  |
| 32 | 63776 | send do1 window |  | do1 |
| 33 | 63776 | recv do1 |  | do1 |
| 34 | 63776 | tick 89 |  | do1 |
| 36 | 63788.813 | kill do1 |  | do1 |
| 39 | 63865 | boot do1 do |  |  |
| 40 | 63865 | send do1 col.add |  | do1 |
| 41 | 63865 | recv do1 |  | do1 |
| 42 | 63865 | tick 76 |  | do1 |
| 44 | 63877.813 | kill do1 |  | do1 |
| 47 | 63941 | boot do1 do |  |  |
| 48 | 63941 | send do1 query |  | do1 |
| 49 | 63941 | recv do1 |  | do1 |
| 50 | 63941 | hold main put |  | do1 |
| 51 | 63941 | flushing do1 |  | do1 |
| 52 | 63941 | kill do1 |  | do1 |
| 53 | 63941 | release arrive |  |  |
| 54 | 63941 | boot do1 do |  |  |
| 55 | 63941 | send do1 undo |  | do1 |
| 56 | 63941 | recv do1 |  | do1 |
| 57 | 63941 | tick 95 |  | do1 |
| 59 | 63953.813 | kill do1 |  | do1 |
| 62 | 64036 | boot do1 do |  |  |
| 63 | 64036 | send do1 undo |  | do1 |
| 64 | 64036 | recv do1 |  | do1 |
| 65 | 64036 | hold main put |  | do1 |
| 66 | 64036 | flushing do1 |  | do1 |
| 67 | 64036 | kill do1 |  | do1 |
| 68 | 64036 | release arrive |  |  |
| 69 | 64036 | boot do1 do |  |  |
| 70 | 64036 | send do1 page.add |  | do1 |
| 71 | 64036 | recv do1 |  | do1 |
| 72 | 64036 | tick 17568 |  | do1 |
| 74 | 64048.813 | kill do1 |  | do1 |
| 77 | 81604 | boot do1 do |  |  |
| 78 | 81604 | flushing do1 |  | do1 |
| 79 | 81604 | landing do1 |  | do1 |
| 80 | 81604 | audit do1 |  | do1 |
| 81 | 81604 | kill do1 |  | do1 |
| 82 | 81604 | boot do1 do |  |  |
| 83 | 81604 | audit do1 |  | do1 |

### seed 7: bulk / crash / bulk 0 / japanese

available 7/7、count 17/17、replay 3/3、compile 2/2、robust 2/2

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 import |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | send do1 row.clear |  | do1 |
| 20 | 0 | recv do1 |  | do1 |
| 21 | 0 | hold main put |  | do1 |
| 22 | 0 | flushing do1 |  | do1 |
| 23 | 0 | kill do1 |  | do1 |
| 24 | 0 | release lose |  |  |
| 25 | 0 | boot do1 do |  |  |
| 26 | 0 | send do1 absorb |  | do1 |
| 27 | 0 | recv do1 |  | do1 |
| 28 | 0 | flushing do1 |  | do1 |
| 29 | 0 | landing do1 |  | do1 |
| 30 | 0 | send do1 absorb |  | do1 |
| 31 | 0 | recv do1 |  | do1 |
| 32 | 0 | send do1 page.name |  | do1 |
| 33 | 0 | recv do1 |  | do1 |
| 34 | 0 | hold main put |  | do1 |
| 35 | 0 | flushing do1 |  | do1 |
| 36 | 0 | kill do1 |  | do1 |
| 37 | 0 | release arrive |  |  |
| 38 | 0 | boot do1 do |  |  |
| 39 | 0 | send do1 meta |  | do1 |
| 40 | 0 | recv do1 |  | do1 |
| 41 | 0 | flushing do1 |  | do1 |
| 42 | 0 | landing do1 |  | do1 |
| 43 | 0 | send do1 row.del |  | do1 |
| 44 | 0 | recv do1 |  | do1 |
| 45 | 0 | hold main put |  | do1 |
| 46 | 0 | flushing do1 |  | do1 |
| 47 | 0 | kill do1 |  | do1 |
| 48 | 0 | release arrive |  |  |
| 49 | 0 | boot do1 do |  |  |
| 50 | 0 | send do1 absorb |  | do1 |
| 51 | 0 | recv do1 |  | do1 |
| 52 | 0 | flushing do1 |  | do1 |
| 53 | 0 | landing do1 |  | do1 |
| 54 | 0 | flushing do1 |  | do1 |
| 55 | 0 | landing do1 |  | do1 |
| 56 | 0 | audit do1 |  | do1 |
| 57 | 0 | kill do1 |  | do1 |
| 58 | 0 | boot do1 do |  |  |
| 59 | 0 | audit do1 |  | do1 |

### seed 8: calm / fault / bulk 0 / lengthy

available 10/10、count 19/19、replay 4/4、compile 3/3、robust 5/5、writer 2/2、intact 4/4、durable 2/2

費用 (GET 換算): 観測 28、丸ごと保存 27、保存待ち 25、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 query |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | fail main put.after |  | do1 |
| 20 | 0 | send do1 meta |  | do1 |
| 21 | 0 | recv do1 |  | do1 |
| 22 | 0 | flushing do1 | +room/0 +398B | do1 |
| 23 | 0 | landing do1 |  | do1 |
| 24 | 0 | send do1 redo |  | do1 |
| 25 | 0 | recv do1 |  | do1 |
| 26 | 0 | flushing do1 |  | do1 |
| 27 | 0 | landing do1 |  | do1 |
| 28 | 0 | kill do1 |  | do1 |
| 29 | 0 | boot do1 do |  |  |
| 30 | 0 | send do1 page.del |  | do1 |
| 31 | 0 | recv do1 |  | do1 |
| 32 | 0 | flushing do1 |  | do1 |
| 33 | 0 | landing do1 |  | do1 |
| 34 | 0 | send do1 row.del |  | do1 |
| 35 | 0 | recv do1 |  | do1 |
| 36 | 0 | send do1 page.name |  | do1 |
| 37 | 0 | recv do1 |  | do1 |
| 38 | 0 | send do1 sql |  | do1 |
| 39 | 0 | recv do1 |  | do1 |
| 40 | 0 | fail main get |  | do1 |
| 41 | 0 | send do1 row.add |  | do1 |
| 42 | 0 | recv do1 |  | do1 |
| 43 | 0 | flushing do1 |  | do1 |
| 44 | 0 | landing do1 |  | do1 |
| 45 | 0 | send do1 style |  | do1 |
| 46 | 0 | recv do1 |  | do1 |
| 47 | 0 | flushing do1 |  | do1 |
| 48 | 0 | landing do1 |  | do1 |
| 49 | 0 | kill do1 |  | do1 |
| 50 | 0 | boot do1 do |  |  |
| 51 | 0 | send do1 exec |  | do1 |
| 52 | 0 | recv do1 |  | do1 |
| 53 | 0 | send do1 page.add |  | do1 |
| 54 | 0 | recv do1 |  | do1 |
| 55 | 0 | send do1 row.clear |  | do1 |
| 56 | 0 | recv do1 |  | do1 |
| 57 | 0 | fail main put.after |  | do1 |
| 58 | 0 | send do1 import |  | do1 |
| 59 | 0 | recv do1 |  | do1 |
| 60 | 0 | flushing do1 |  | do1 |
| 61 | 0 | landing do1 |  | do1 |
| 62 | 0 | send do1 echo.cell |  | do1 |
| 63 | 0 | recv do1 |  | do1 |
| 64 | 0 | flushing do1 |  | do1 |
| 65 | 0 | landing do1 |  | do1 |
| 66 | 0 | kill do1 |  | do1 |
| 67 | 0 | boot do1 do |  |  |
| 68 | 0 | send do1 echo.style |  | do1 |
| 69 | 0 | recv do1 |  | do1 |
| 70 | 0 | flushing do1 |  | do1 |
| 71 | 0 | landing do1 |  | do1 |
| 72 | 0 | audit do1 |  | do1 |
| 73 | 0 | kill do1 |  | do1 |
| 74 | 0 | boot do1 do |  |  |
| 75 | 0 | audit do1 |  | do1 |

### seed 9: crowd / fault / bulk 0 / lengthy

available 10/10、count 19/19、replay 3/3、compile 3/3、robust 5/5、writer 2/2、intact 4/4、durable 2/2

費用 (GET 換算): 観測 28、丸ごと保存 27、保存待ち 25、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 row.clear |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | settle do1 |  | do1 |
| 20 | 0 | fail main put.after |  | do1 |
| 21 | 0 | send do1 page.copy |  | do1 |
| 22 | 0 | recv do1 |  | do1 |
| 23 | 0 | flushing do1 | +room/0 +398B | do1 |
| 24 | 0 | landing do1 |  | do1 |
| 25 | 0 | send do1 echo.style |  | do1 |
| 26 | 0 | recv do1 |  | do1 |
| 27 | 0 | flushing do1 |  | do1 |
| 28 | 0 | landing do1 |  | do1 |
| 29 | 0 | kill do1 |  | do1 |
| 30 | 0 | boot do1 do |  |  |
| 31 | 0 | send do1 style |  | do1 |
| 32 | 0 | recv do1 |  | do1 |
| 33 | 0 | settle do1 |  | do1 |
| 34 | 0 | send do1 redo |  | do1 |
| 35 | 0 | recv do1 |  | do1 |
| 36 | 0 | settle do1 |  | do1 |
| 37 | 0 | fail main get |  | do1 |
| 38 | 0 | send do1 col.name |  | do1 |
| 39 | 0 | recv do1 |  | do1 |
| 40 | 0 | flushing do1 |  | do1 |
| 41 | 0 | landing do1 |  | do1 |
| 42 | 0 | send do1 page.add |  | do1 |
| 43 | 0 | recv do1 |  | do1 |
| 44 | 0 | flushing do1 |  | do1 |
| 45 | 0 | landing do1 |  | do1 |
| 46 | 0 | kill do1 |  | do1 |
| 47 | 0 | boot do1 do |  |  |
| 48 | 0 | send do1 publish |  | do1 |
| 49 | 0 | recv do1 |  | do1 |
| 50 | 0 | settle do1 |  | do1 |
| 51 | 0 | flushing do1 |  | do1 |
| 52 | 0 | landing do1 |  | do1 |
| 53 | 0 | fail main put.after |  | do1 |
| 54 | 0 | send do1 col.add |  | do1 |
| 55 | 0 | recv do1 |  | do1 |
| 56 | 0 | flushing do1 |  | do1 |
| 57 | 0 | landing do1 |  | do1 |
| 58 | 0 | send do1 publish |  | do1 |
| 59 | 0 | recv do1 |  | do1 |
| 60 | 0 | flushing do1 |  | do1 |
| 61 | 0 | landing do1 |  | do1 |
| 62 | 0 | kill do1 |  | do1 |
| 63 | 0 | boot do1 do |  |  |
| 64 | 0 | send do1 import |  | do1 |
| 65 | 0 | recv do1 |  | do1 |
| 66 | 0 | settle do1 |  | do1 |
| 67 | 0 | flushing do1 |  | do1 |
| 68 | 0 | landing do1 |  | do1 |
| 69 | 0 | audit do1 |  | do1 |
| 70 | 0 | kill do1 |  | do1 |
| 71 | 0 | boot do1 do |  |  |
| 72 | 0 | audit do1 |  | do1 |

### seed 10: long / fault / bulk 0 / japanese

available 8/8、count 18/18、replay 2/2、compile 1/1、robust 2/2、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 15.5、丸ごと保存 15.5、保存待ち 25.001、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 absorb |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | tick 3577 |  | do1 |
| 21 | 2.813 | flushing do1 | +room/0 +398B | do1 |
| 22 | 2.813 | landing do1 |  | do1 |
| 25 | 12.813 | kill do1 |  | do1 |
| 28 | 3577 | boot do1 do |  |  |
| 29 | 3577 | fail main put.after |  | do1 |
| 30 | 3577 | send do1 cell |  | do1 |
| 31 | 3577 | recv do1 |  | do1 |
| 32 | 3577 | flushing do1 |  | do1 |
| 33 | 3577 | landing do1 |  | do1 |
| 34 | 3577 | send do1 import |  | do1 |
| 35 | 3577 | recv do1 |  | do1 |
| 36 | 3577 | flushing do1 |  | do1 |
| 37 | 3577 | landing do1 |  | do1 |
| 38 | 3577 | kill do1 |  | do1 |
| 39 | 3577 | boot do1 do |  |  |
| 40 | 3577 | send do1 col.del |  | do1 |
| 41 | 3577 | recv do1 |  | do1 |
| 42 | 3577 | tick 9 |  | do1 |
| 44 | 3586 | send do1 page.copy |  | do1 |
| 45 | 3586 | recv do1 |  | do1 |
| 46 | 3586 | tick 26 |  | do1 |
| 48 | 3589.813 | kill do1 |  | do1 |
| 51 | 3612 | boot do1 do |  |  |
| 52 | 3612 | fail main get |  | do1 |
| 53 | 3612 | send do1 meta |  | do1 |
| 54 | 3612 | recv do1 |  | do1 |
| 55 | 3612 | flushing do1 |  | do1 |
| 56 | 3612 | landing do1 |  | do1 |
| 57 | 3612 | send do1 page.copy |  | do1 |
| 58 | 3612 | recv do1 |  | do1 |
| 59 | 3612 | flushing do1 |  | do1 |
| 60 | 3612 | landing do1 |  | do1 |
| 61 | 3612 | kill do1 |  | do1 |
| 62 | 3612 | boot do1 do |  |  |
| 63 | 3612 | send do1 cell |  | do1 |
| 64 | 3612 | recv do1 |  | do1 |
| 65 | 3612 | tick 2715 |  | do1 |
| 67 | 6327 | fail main get |  | do1 |
| 68 | 6327 | send do1 query |  | do1 |
| 69 | 6327 | recv do1 |  | do1 |
| 70 | 6327 | flushing do1 |  | do1 |
| 71 | 6327 | landing do1 |  | do1 |
| 72 | 6327 | send do1 query |  | do1 |
| 73 | 6327 | recv do1 |  | do1 |
| 74 | 6327 | flushing do1 |  | do1 |
| 75 | 6327 | landing do1 |  | do1 |
| 76 | 6327 | kill do1 |  | do1 |
| 77 | 6327 | boot do1 do |  |  |
| 78 | 6327 | send do1 col.name |  | do1 |
| 79 | 6327 | recv do1 |  | do1 |
| 80 | 6327 | tick 114 |  | do1 |
| 82 | 6441 | flushing do1 |  | do1 |
| 83 | 6441 | landing do1 |  | do1 |
| 84 | 6441 | audit do1 |  | do1 |
| 85 | 6441 | kill do1 |  | do1 |
| 86 | 6441 | boot do1 do |  |  |
| 87 | 6441 | audit do1 |  | do1 |

### seed 11: bulk / fault / bulk 0 / ascii

available 13/13、count 27/27、replay 4/4、compile 3/3、robust 5/5、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 14.5、丸ごと保存 14.5、保存待ち 12.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 import |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | fail main put.after |  | do1 |
| 20 | 0 | send do1 row.clear |  | do1 |
| 21 | 0 | recv do1 |  | do1 |
| 22 | 0 | flushing do1 | +room/0 +642B | do1 |
| 23 | 0 | landing do1 |  | do1 |
| 24 | 0 | send do1 row.del |  | do1 |
| 25 | 0 | recv do1 |  | do1 |
| 26 | 0 | flushing do1 |  | do1 |
| 27 | 0 | landing do1 |  | do1 |
| 28 | 0 | kill do1 |  | do1 |
| 29 | 0 | boot do1 do |  |  |
| 30 | 0 | send do1 import |  | do1 |
| 31 | 0 | recv do1 |  | do1 |
| 32 | 0 | flushing do1 |  | do1 |
| 33 | 0 | landing do1 |  | do1 |
| 34 | 0 | send do1 sql |  | do1 |
| 35 | 0 | recv do1 |  | do1 |
| 36 | 0 | kill do1 |  | do1 |
| 37 | 0 | boot do1 do |  |  |
| 38 | 0 | fail main get |  | do1 |
| 39 | 0 | send do1 sql |  | do1 |
| 40 | 0 | recv do1 |  | do1 |
| 41 | 0 | flushing do1 |  | do1 |
| 42 | 0 | landing do1 |  | do1 |
| 43 | 0 | send do1 redo |  | do1 |
| 44 | 0 | recv do1 |  | do1 |
| 45 | 0 | flushing do1 |  | do1 |
| 46 | 0 | landing do1 |  | do1 |
| 47 | 0 | kill do1 |  | do1 |
| 48 | 0 | boot do1 do |  |  |
| 49 | 0 | send do1 import |  | do1 |
| 50 | 0 | recv do1 |  | do1 |
| 51 | 0 | fail main put.after |  | do1 |
| 52 | 0 | send do1 import |  | do1 |
| 53 | 0 | recv do1 |  | do1 |
| 54 | 0 | flushing do1 |  | do1 |
| 55 | 0 | landing do1 |  | do1 |
| 56 | 0 | send do1 publish |  | do1 |
| 57 | 0 | recv do1 |  | do1 |
| 58 | 0 | flushing do1 |  | do1 |
| 59 | 0 | landing do1 |  | do1 |
| 60 | 0 | kill do1 |  | do1 |
| 61 | 0 | boot do1 do |  |  |
| 62 | 0 | send do1 query |  | do1 |
| 63 | 0 | recv do1 |  | do1 |
| 64 | 0 | flushing do1 |  | do1 |
| 65 | 0 | landing do1 |  | do1 |
| 66 | 0 | kill do1 |  | do1 |
| 67 | 0 | boot do1 do |  |  |
| 68 | 0 | flushing do1 |  | do1 |
| 69 | 0 | landing do1 |  | do1 |
| 70 | 0 | audit do1 |  | do1 |
| 71 | 0 | kill do1 |  | do1 |
| 72 | 0 | boot do1 do |  |  |
| 73 | 0 | audit do1 |  | do1 |

### seed 12: calm / rival / bulk 0 / ascii

available 13/13、count 29/29、replay 4/4、compile 3/3、robust 4/4、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 12.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 import |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | send do1 row.del |  | do1 |
| 20 | 0 | recv do1 |  | do1 |
| 21 | 0 | boot do9 do |  | do1 |
| 22 | 0 | send do9 page.copy |  | do1 do9 |
| 23 | 0 | recv do9 |  | do1 do9 |
| 24 | 0 | send do1 page.copy |  | do1 do9 |
| 25 | 0 | recv do1 |  | do1 do9 |
| 26 | 0 | hold main put |  | do1 do9 |
| 27 | 0 | flushing do1 |  | do1 do9 |
| 28 | 0 | flushing do9 |  | do1 do9 |
| 29 | 0 | landing do9 |  | do1 do9 |
| 30 | 0 | release arrive | +room/0 +628B | do1 do9 |
| 31 | 0 | landing do1 |  | do1 do9 |
| 32 | 0 | kill do9 |  | do1 do9 |
| 33 | 0 | kill do1 |  | do1 |
| 34 | 0 | boot do1 do |  |  |
| 35 | 0 | send do1 echo.cell |  | do1 |
| 36 | 0 | recv do1 |  | do1 |
| 37 | 0 | send do1 sql |  | do1 |
| 38 | 0 | recv do1 |  | do1 |
| 39 | 0 | send do1 query |  | do1 |
| 40 | 0 | recv do1 |  | do1 |
| 41 | 0 | send do1 meta |  | do1 |
| 42 | 0 | recv do1 |  | do1 |
| 43 | 0 | boot do9 do |  | do1 |
| 44 | 0 | send do9 sql |  | do1 do9 |
| 45 | 0 | recv do9 |  | do1 do9 |
| 46 | 0 | send do1 query |  | do1 do9 |
| 47 | 0 | recv do1 |  | do1 do9 |
| 48 | 0 | hold main put |  | do1 do9 |
| 49 | 0 | flushing do1 |  | do1 do9 |
| 50 | 0 | flushing do9 |  | do1 do9 |
| 51 | 0 | landing do9 |  | do1 do9 |
| 52 | 0 | release arrive |  | do1 do9 |
| 53 | 0 | landing do1 |  | do1 do9 |
| 54 | 0 | kill do9 |  | do1 do9 |
| 55 | 0 | kill do1 |  | do1 |
| 56 | 0 | boot do1 do |  |  |
| 57 | 0 | send do1 col.add |  | do1 |
| 58 | 0 | recv do1 |  | do1 |
| 59 | 0 | send do1 col.clear |  | do1 |
| 60 | 0 | recv do1 |  | do1 |
| 61 | 0 | boot do9 do |  | do1 |
| 62 | 0 | send do1 page.copy |  | do1 do9 |
| 63 | 0 | recv do1 |  | do1 do9 |
| 64 | 0 | flushing do1 |  | do1 do9 |
| 65 | 0 | landing do1 |  | do1 do9 |
| 66 | 0 | send do9 import |  | do1 do9 |
| 67 | 0 | recv do9 |  | do1 do9 |
| 68 | 0 | flushing do9 |  | do1 do9 |
| 69 | 0 | landing do9 |  | do1 do9 |
| 70 | 0 | send do1 page.copy |  | do1 do9 |
| 71 | 0 | recv do1 |  | do1 do9 |
| 72 | 0 | flushing do1 |  | do1 do9 |
| 73 | 0 | landing do1 |  | do1 do9 |
| 74 | 0 | kill do9 |  | do1 do9 |
| 75 | 0 | kill do1 |  | do1 |
| 76 | 0 | boot do1 do |  |  |
| 77 | 0 | send do1 page.name |  | do1 |
| 78 | 0 | recv do1 |  | do1 |
| 79 | 0 | send do1 page.name |  | do1 |
| 80 | 0 | recv do1 |  | do1 |
| 81 | 0 | send do1 col.add |  | do1 |
| 82 | 0 | recv do1 |  | do1 |
| 83 | 0 | flushing do1 |  | do1 |
| 84 | 0 | landing do1 |  | do1 |
| 85 | 0 | audit do1 |  | do1 |
| 86 | 0 | kill do1 |  | do1 |
| 87 | 0 | boot do1 do |  |  |
| 88 | 0 | audit do1 |  | do1 |

### seed 13: crowd / rival / bulk 0 / japanese

available 14/14、count 32/32、replay 2/2、compile 2/2、robust 4/4、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 12.5、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 row.del |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | settle do1 |  | do1 |
| 20 | 0 | flushing do1 | +room/0 +398B | do1 |
| 21 | 0 | landing do1 |  | do1 |
| 22 | 0 | boot do9 do |  | do1 |
| 23 | 0 | send do9 row.add |  | do1 do9 |
| 24 | 0 | recv do9 |  | do1 do9 |
| 25 | 0 | flushing do9 |  | do1 do9 |
| 26 | 0 | landing do9 |  | do1 do9 |
| 27 | 0 | send do1 col.add |  | do1 do9 |
| 28 | 0 | recv do1 |  | do1 do9 |
| 29 | 0 | flushing do1 |  | do1 do9 |
| 30 | 0 | landing do1 |  | do1 do9 |
| 31 | 0 | kill do9 |  | do1 do9 |
| 32 | 0 | kill do1 |  | do1 |
| 33 | 0 | boot do1 do |  |  |
| 34 | 0 | send do1 page.add |  | do1 |
| 35 | 0 | recv do1 |  | do1 |
| 36 | 0 | settle do1 |  | do1 |
| 37 | 0 | send do1 import |  | do1 |
| 38 | 0 | recv do1 |  | do1 |
| 39 | 0 | settle do1 |  | do1 |
| 40 | 0 | boot do9 do |  | do1 |
| 41 | 0 | send do9 col.del |  | do1 do9 |
| 42 | 0 | recv do9 |  | do1 do9 |
| 43 | 0 | flushing do9 |  | do1 do9 |
| 44 | 0 | landing do9 |  | do1 do9 |
| 45 | 0 | send do1 exec |  | do1 do9 |
| 46 | 0 | recv do1 |  | do1 do9 |
| 47 | 0 | flushing do1 |  | do1 do9 |
| 48 | 0 | landing do1 |  | do1 do9 |
| 49 | 0 | kill do9 |  | do1 do9 |
| 50 | 0 | kill do1 |  | do1 |
| 51 | 0 | boot do1 do |  |  |
| 52 | 0 | send do1 echo.style |  | do1 |
| 53 | 0 | recv do1 |  | do1 |
| 54 | 0 | settle do1 |  | do1 |
| 55 | 0 | flushing do1 |  | do1 |
| 56 | 0 | landing do1 |  | do1 |
| 57 | 0 | boot do9 do |  | do1 |
| 58 | 0 | send do9 row.del |  | do1 do9 |
| 59 | 0 | recv do9 |  | do1 do9 |
| 60 | 0 | flushing do9 |  | do1 do9 |
| 61 | 0 | landing do9 |  | do1 do9 |
| 62 | 0 | send do1 page.del |  | do1 do9 |
| 63 | 0 | recv do1 |  | do1 do9 |
| 64 | 0 | flushing do1 |  | do1 do9 |
| 65 | 0 | landing do1 |  | do1 do9 |
| 66 | 0 | kill do9 |  | do1 do9 |
| 67 | 0 | kill do1 |  | do1 |
| 68 | 0 | boot do1 do |  |  |
| 69 | 0 | send do1 row.clear |  | do1 |
| 70 | 0 | recv do1 |  | do1 |
| 71 | 0 | settle do1 |  | do1 |
| 72 | 0 | flushing do1 |  | do1 |
| 73 | 0 | landing do1 |  | do1 |
| 74 | 0 | audit do1 |  | do1 |
| 75 | 0 | kill do1 |  | do1 |
| 76 | 0 | boot do1 do |  |  |
| 77 | 0 | audit do1 |  | do1 |

### seed 14: long / rival / bulk 0 / ascii

available 14/14、count 40/40、replay 2/2、compile 1/1、robust 1/1

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 exec |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | tick 88 |  | do1 |
| 21 | 12.813 | kill do1 |  | do1 |
| 24 | 88 | boot do1 do |  |  |
| 25 | 88 | boot do9 do |  | do1 |
| 26 | 88 | send do9 col.name |  | do1 do9 |
| 27 | 88 | recv do9 |  | do1 do9 |
| 28 | 88 | flushing do9 |  | do1 do9 |
| 29 | 88 | landing do9 |  | do1 do9 |
| 30 | 88 | send do1 sql |  | do1 do9 |
| 31 | 88 | recv do1 |  | do1 do9 |
| 32 | 88 | flushing do1 |  | do1 do9 |
| 33 | 88 | landing do1 |  | do1 do9 |
| 34 | 88 | kill do9 |  | do1 do9 |
| 35 | 88 | kill do1 |  | do1 |
| 36 | 88 | boot do1 do |  |  |
| 37 | 88 | send do1 echo.cell |  | do1 |
| 38 | 88 | recv do1 |  | do1 |
| 39 | 88 | tick 33301 |  | do1 |
| 41 | 100.813 | kill do1 |  | do1 |
| 44 | 33389 | boot do1 do |  |  |
| 45 | 33389 | send do1 leave |  | do1 |
| 46 | 33389 | recv do1 |  | do1 |
| 47 | 33389 | tick 69869 |  | do1 |
| 49 | 33401.813 | kill do1 |  | do1 |
| 52 | 103258 | boot do1 do |  |  |
| 53 | 103258 | boot do9 do |  | do1 |
| 54 | 103258 | send do9 page.del |  | do1 do9 |
| 55 | 103258 | recv do9 |  | do1 do9 |
| 56 | 103258 | flushing do9 |  | do1 do9 |
| 57 | 103258 | landing do9 |  | do1 do9 |
| 58 | 103258 | send do1 row.add |  | do1 do9 |
| 59 | 103258 | recv do1 |  | do1 do9 |
| 60 | 103258 | flushing do1 |  | do1 do9 |
| 61 | 103258 | landing do1 |  | do1 do9 |
| 62 | 103258 | kill do9 |  | do1 do9 |
| 63 | 103258 | kill do1 |  | do1 |
| 64 | 103258 | boot do1 do |  |  |
| 65 | 103258 | send do1 col.del |  | do1 |
| 66 | 103258 | recv do1 |  | do1 |
| 67 | 103258 | tick 40 |  | do1 |
| 69 | 103270.813 | kill do1 |  | do1 |
| 72 | 103298 | boot do1 do |  |  |
| 73 | 103298 | boot do9 do |  | do1 |
| 74 | 103298 | send do1 redo |  | do1 do9 |
| 75 | 103298 | recv do1 |  | do1 do9 |
| 76 | 103298 | flushing do1 |  | do1 do9 |
| 77 | 103298 | landing do1 |  | do1 do9 |
| 78 | 103298 | send do9 exec |  | do1 do9 |
| 79 | 103298 | recv do9 |  | do1 do9 |
| 80 | 103298 | flushing do9 |  | do1 do9 |
| 81 | 103298 | landing do9 |  | do1 do9 |
| 82 | 103298 | send do1 publish |  | do1 do9 |
| 83 | 103298 | recv do1 |  | do1 do9 |
| 84 | 103298 | flushing do1 |  | do1 do9 |
| 85 | 103298 | landing do1 |  | do1 do9 |
| 86 | 103298 | kill do9 |  | do1 do9 |
| 87 | 103298 | kill do1 |  | do1 |
| 88 | 103298 | boot do1 do |  |  |
| 89 | 103298 | send do1 cell |  | do1 |
| 90 | 103298 | recv do1 |  | do1 |
| 91 | 103298 | tick 40 |  | do1 |
| 93 | 103310.813 | kill do1 |  | do1 |
| 96 | 103338 | boot do1 do |  |  |
| 97 | 103338 | flushing do1 |  | do1 |
| 98 | 103338 | landing do1 |  | do1 |
| 99 | 103338 | audit do1 |  | do1 |
| 100 | 103338 | kill do1 |  | do1 |
| 101 | 103338 | boot do1 do |  |  |
| 102 | 103338 | audit do1 |  | do1 |

### seed 15: bulk / rival / bulk 0 / symbol

available 12/12、count 28/28、replay 3/3、compile 2/2、robust 3/3、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 12.5、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 window |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | boot do9 do |  | do1 |
| 20 | 0 | send do9 col.add |  | do1 do9 |
| 21 | 0 | recv do9 |  | do1 do9 |
| 22 | 0 | send do1 query |  | do1 do9 |
| 23 | 0 | recv do1 |  | do1 do9 |
| 24 | 0 | hold main put |  | do1 do9 |
| 25 | 0 | flushing do1 |  | do1 do9 |
| 26 | 0 | flushing do9 |  | do1 do9 |
| 27 | 0 | landing do9 |  | do1 do9 |
| 28 | 0 | release arrive | +room/0 +398B | do1 do9 |
| 29 | 0 | landing do1 |  | do1 do9 |
| 30 | 0 | kill do9 |  | do1 do9 |
| 31 | 0 | kill do1 |  | do1 |
| 32 | 0 | boot do1 do |  |  |
| 33 | 0 | send do1 absorb |  | do1 |
| 34 | 0 | recv do1 |  | do1 |
| 35 | 0 | send do1 meta |  | do1 |
| 36 | 0 | recv do1 |  | do1 |
| 37 | 0 | flushing do1 |  | do1 |
| 38 | 0 | landing do1 |  | do1 |
| 39 | 0 | boot do9 do |  | do1 |
| 40 | 0 | send do9 col.del |  | do1 do9 |
| 41 | 0 | recv do9 |  | do1 do9 |
| 42 | 0 | flushing do9 |  | do1 do9 |
| 43 | 0 | landing do9 |  | do1 do9 |
| 44 | 0 | send do1 publish |  | do1 do9 |
| 45 | 0 | recv do1 |  | do1 do9 |
| 46 | 0 | flushing do1 |  | do1 do9 |
| 47 | 0 | landing do1 |  | do1 do9 |
| 48 | 0 | kill do9 |  | do1 do9 |
| 49 | 0 | kill do1 |  | do1 |
| 50 | 0 | boot do1 do |  |  |
| 51 | 0 | send do1 absorb |  | do1 |
| 52 | 0 | recv do1 |  | do1 |
| 53 | 0 | flushing do1 |  | do1 |
| 54 | 0 | landing do1 |  | do1 |
| 55 | 0 | boot do9 do |  | do1 |
| 56 | 0 | send do9 meta |  | do1 do9 |
| 57 | 0 | recv do9 |  | do1 do9 |
| 58 | 0 | flushing do9 |  | do1 do9 |
| 59 | 0 | landing do9 |  | do1 do9 |
| 60 | 0 | send do1 meta |  | do1 do9 |
| 61 | 0 | recv do1 |  | do1 do9 |
| 62 | 0 | flushing do1 |  | do1 do9 |
| 63 | 0 | landing do1 |  | do1 do9 |
| 64 | 0 | kill do9 |  | do1 do9 |
| 65 | 0 | kill do1 |  | do1 |
| 66 | 0 | boot do1 do |  |  |
| 67 | 0 | send do1 col.add |  | do1 |
| 68 | 0 | recv do1 |  | do1 |
| 69 | 0 | flushing do1 |  | do1 |
| 70 | 0 | landing do1 |  | do1 |
| 71 | 0 | audit do1 |  | do1 |
| 72 | 0 | kill do1 |  | do1 |
| 73 | 0 | boot do1 do |  |  |
| 74 | 0 | audit do1 |  | do1 |

### seed 16: calm / restart / bulk 0 / japanese

available 7/7、count 17/17、replay 3/3、compile 2/2、robust 2/2

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 col.add |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | send do1 page.name |  | do1 |
| 20 | 0 | recv do1 |  | do1 |
| 21 | 0 | kill do1 |  | do1 |
| 22 | 0 | boot do1 do |  |  |
| 23 | 0 | send do1 page.del |  | do1 |
| 24 | 0 | recv do1 |  | do1 |
| 25 | 0 | flushing do1 |  | do1 |
| 26 | 0 | landing do1 |  | do1 |
| 27 | 0 | send do1 publish |  | do1 |
| 28 | 0 | recv do1 |  | do1 |
| 29 | 0 | send do1 row.clear |  | do1 |
| 30 | 0 | recv do1 |  | do1 |
| 31 | 0 | flushing do1 |  | do1 |
| 32 | 0 | landing do1 |  | do1 |
| 33 | 0 | send do1 undo |  | do1 |
| 34 | 0 | recv do1 |  | do1 |
| 35 | 0 | kill do1 |  | do1 |
| 36 | 0 | boot do1 do |  |  |
| 37 | 0 | send do1 page.del |  | do1 |
| 38 | 0 | recv do1 |  | do1 |
| 39 | 0 | send do1 page.del |  | do1 |
| 40 | 0 | recv do1 |  | do1 |
| 41 | 0 | send do1 cell |  | do1 |
| 42 | 0 | recv do1 |  | do1 |
| 43 | 0 | send do1 col.del |  | do1 |
| 44 | 0 | recv do1 |  | do1 |
| 45 | 0 | kill do1 |  | do1 |
| 46 | 0 | boot do1 do |  |  |
| 47 | 0 | send do1 echo.cell |  | do1 |
| 48 | 0 | recv do1 |  | do1 |
| 49 | 0 | flushing do1 |  | do1 |
| 50 | 0 | landing do1 |  | do1 |
| 51 | 0 | audit do1 |  | do1 |
| 52 | 0 | kill do1 |  | do1 |
| 53 | 0 | boot do1 do |  |  |
| 54 | 0 | audit do1 |  | do1 |

### seed 17: crowd / restart / bulk 0 / japanese

available 7/7、count 17/17、replay 2/2、compile 2/2、robust 2/2

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 0

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 sql |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | settle do1 |  | do1 |
| 20 | 0 | send do1 exec |  | do1 |
| 21 | 0 | recv do1 |  | do1 |
| 22 | 0 | kill do1 |  | do1 |
| 23 | 0 | boot do1 do |  |  |
| 24 | 0 | send do1 publish |  | do1 |
| 25 | 0 | recv do1 |  | do1 |
| 26 | 0 | settle do1 |  | do1 |
| 27 | 0 | send do1 page.del |  | do1 |
| 28 | 0 | recv do1 |  | do1 |
| 29 | 0 | settle do1 |  | do1 |
| 30 | 0 | send do1 undo |  | do1 |
| 31 | 0 | recv do1 |  | do1 |
| 32 | 0 | kill do1 |  | do1 |
| 33 | 0 | boot do1 do |  |  |
| 34 | 0 | send do1 exec |  | do1 |
| 35 | 0 | recv do1 |  | do1 |
| 36 | 0 | settle do1 |  | do1 |
| 37 | 0 | send do1 echo.style |  | do1 |
| 38 | 0 | recv do1 |  | do1 |
| 39 | 0 | kill do1 |  | do1 |
| 40 | 0 | boot do1 do |  |  |
| 41 | 0 | send do1 absorb |  | do1 |
| 42 | 0 | recv do1 |  | do1 |
| 43 | 0 | settle do1 |  | do1 |
| 44 | 0 | flushing do1 |  | do1 |
| 45 | 0 | landing do1 |  | do1 |
| 46 | 0 | audit do1 |  | do1 |
| 47 | 0 | kill do1 |  | do1 |
| 48 | 0 | boot do1 do |  |  |
| 49 | 0 | audit do1 |  | do1 |

### seed 18: long / restart / bulk 0 / ascii

available 13/13、count 31/31、replay 3/3、compile 2/2、robust 3/3、writer 1/1、intact 2/2、durable 1/1

費用 (GET 換算): 観測 13.5、丸ごと保存 13.5、保存待ち 25.001、待ちの基準 25

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 leave |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | tick 3 |  | do1 |
| 21 | 2.813 | flushing do1 | +room/0 +398B | do1 |
| 22 | 2.813 | landing do1 |  | do1 |
| 25 | 3 | send do1 leave |  | do1 |
| 26 | 3 | recv do1 |  | do1 |
| 27 | 3 | kill do1 |  | do1 |
| 28 | 3 | boot do1 do |  |  |
| 29 | 3 | send do1 style |  | do1 |
| 30 | 3 | recv do1 |  | do1 |
| 31 | 3 | tick 36 |  | do1 |
| 33 | 15.813 | kill do1 |  | do1 |
| 36 | 39 | boot do1 do |  |  |
| 37 | 39 | send do1 page.del |  | do1 |
| 38 | 39 | recv do1 |  | do1 |
| 39 | 39 | tick 73558 |  | do1 |
| 41 | 51.813 | kill do1 |  | do1 |
| 44 | 73597 | boot do1 do |  |  |
| 45 | 73597 | send do1 col.clear |  | do1 |
| 46 | 73597 | recv do1 |  | do1 |
| 47 | 73597 | kill do1 |  | do1 |
| 48 | 73597 | boot do1 do |  |  |
| 49 | 73597 | send do1 col.del |  | do1 |
| 50 | 73597 | recv do1 |  | do1 |
| 51 | 73597 | tick 75256 |  | do1 |
| 53 | 73609.813 | kill do1 |  | do1 |
| 56 | 148853 | boot do1 do |  |  |
| 57 | 148853 | send do1 page.copy |  | do1 |
| 58 | 148853 | recv do1 |  | do1 |
| 59 | 148853 | kill do1 |  | do1 |
| 60 | 148853 | boot do1 do |  |  |
| 61 | 148853 | send do1 query |  | do1 |
| 62 | 148853 | recv do1 |  | do1 |
| 63 | 148853 | tick 19 |  | do1 |
| 65 | 148865.813 | kill do1 |  | do1 |
| 68 | 148872 | boot do1 do |  |  |
| 69 | 148872 | flushing do1 |  | do1 |
| 70 | 148872 | landing do1 |  | do1 |
| 71 | 148872 | audit do1 |  | do1 |
| 72 | 148872 | kill do1 |  | do1 |
| 73 | 148872 | boot do1 do |  |  |
| 74 | 148872 | audit do1 |  | do1 |

### seed 19: bulk / restart / bulk 0 / ascii

available 8/8、count 22/22、replay 2/2、compile 1/1、robust 1/1

費用 (GET 換算): 観測 1、丸ごと保存 1、保存待ち 0、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 import |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | kill do1 |  | do1 |
| 20 | 0 | boot do1 do |  |  |
| 21 | 0 | send do1 page.name |  | do1 |
| 22 | 0 | recv do1 |  | do1 |
| 23 | 0 | kill do1 |  | do1 |
| 24 | 0 | boot do1 do |  |  |
| 25 | 0 | send do1 col.add |  | do1 |
| 26 | 0 | recv do1 |  | do1 |
| 27 | 0 | flushing do1 |  | do1 |
| 28 | 0 | landing do1 |  | do1 |
| 29 | 0 | send do1 col.clear |  | do1 |
| 30 | 0 | recv do1 |  | do1 |
| 31 | 0 | flushing do1 |  | do1 |
| 32 | 0 | landing do1 |  | do1 |
| 33 | 0 | send do1 exec |  | do1 |
| 34 | 0 | recv do1 |  | do1 |
| 35 | 0 | kill do1 |  | do1 |
| 36 | 0 | boot do1 do |  |  |
| 37 | 0 | send do1 absorb |  | do1 |
| 38 | 0 | recv do1 |  | do1 |
| 39 | 0 | kill do1 |  | do1 |
| 40 | 0 | boot do1 do |  |  |
| 41 | 0 | send do1 leave |  | do1 |
| 42 | 0 | recv do1 |  | do1 |
| 43 | 0 | kill do1 |  | do1 |
| 44 | 0 | boot do1 do |  |  |
| 45 | 0 | send do1 absorb |  | do1 |
| 46 | 0 | recv do1 |  | do1 |
| 47 | 0 | flushing do1 |  | do1 |
| 48 | 0 | landing do1 |  | do1 |
| 49 | 0 | flushing do1 |  | do1 |
| 50 | 0 | landing do1 |  | do1 |
| 51 | 0 | audit do1 |  | do1 |
| 52 | 0 | kill do1 |  | do1 |
| 53 | 0 | boot do1 do |  |  |
| 54 | 0 | audit do1 |  | do1 |

### seed 20: calm / none / bulk 1 / japanese

available 157/157、count 213/214、replay 57/57、compile 55/55、robust 105/105、writer 13/13、intact 27/27、durable 13/13

費用 (GET 換算): 観測 164.25、丸ごと保存 164.25、保存待ち 162.5、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 absorb |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | flushing do1 | +room/0 +398B | do1 |
| 20 | 0 | landing do1 |  | do1 |
| 21 | 0 | send do1 import |  | do1 |
| 22 | 0 | recv do1 |  | do1 |
| 23 | 0 | flushing do1 |  | do1 |
| 24 | 0 | landing do1 |  | do1 |
| 25 | 0 | send do1 absorb |  | do1 |
| 26 | 0 | recv do1 |  | do1 |
| 27 | 0 | flushing do1 |  | do1 |
| 28 | 0 | landing do1 |  | do1 |
| 29 | 0 | send do1 col.del |  | do1 |
| 30 | 0 | recv do1 |  | do1 |
| 31 | 0 | flushing do1 |  | do1 |
| 32 | 0 | landing do1 |  | do1 |
| 33 | 0 | send do1 col.name |  | do1 |
| 34 | 0 | recv do1 |  | do1 |
| 35 | 0 | flushing do1 |  | do1 |
| 36 | 0 | landing do1 |  | do1 |
| 37 | 0 | send do1 absorb |  | do1 |
| 38 | 0 | recv do1 |  | do1 |
| 39 | 0 | flushing do1 |  | do1 |
| 40 | 0 | landing do1 |  | do1 |
| 41 | 0 | send do1 absorb |  | do1 |
| 42 | 0 | recv do1 |  | do1 |
| 43 | 0 | flushing do1 |  | do1 |
| 44 | 0 | landing do1 |  | do1 |
| 45 | 0 | send do1 absorb |  | do1 |
| 46 | 0 | recv do1 |  | do1 |
| 47 | 0 | flushing do1 |  | do1 |
| 48 | 0 | landing do1 |  | do1 |
| 49 | 0 | send do1 import |  | do1 |
| 50 | 0 | recv do1 |  | do1 |
| 51 | 0 | flushing do1 | +96750B | do1 |
| 52 | 0 | landing do1 |  | do1 |
| 53 | 0 | send do1 echo.style |  | do1 |
| 54 | 0 | recv do1 |  | do1 |
| 55 | 0 | flushing do1 |  | do1 |
| 56 | 0 | landing do1 |  | do1 |
| 57 | 0 | send do1 absorb |  | do1 |
| 58 | 0 | recv do1 |  | do1 |
| 59 | 0 | flushing do1 |  | do1 |
| 60 | 0 | landing do1 |  | do1 |
| 61 | 0 | send do1 absorb |  | do1 |
| 62 | 0 | recv do1 |  | do1 |
| 63 | 0 | flushing do1 |  | do1 |
| 64 | 0 | landing do1 |  | do1 |
| 65 | 0 | send do1 absorb |  | do1 |
| 66 | 0 | recv do1 |  | do1 |
| 67 | 0 | flushing do1 |  | do1 |
| 68 | 0 | landing do1 |  | do1 |
| 69 | 0 | send do1 import |  | do1 |
| 70 | 0 | recv do1 |  | do1 |
| 71 | 0 | flushing do1 | +103182B | do1 |
| 72 | 0 | landing do1 |  | do1 |
| 73 | 0 | send do1 col.clear |  | do1 |
| 74 | 0 | recv do1 |  | do1 |
| 75 | 0 | flushing do1 |  | do1 |
| 76 | 0 | landing do1 |  | do1 |
| 77 | 0 | send do1 absorb |  | do1 |
| 78 | 0 | recv do1 |  | do1 |
| 79 | 0 | flushing do1 |  | do1 |
| 80 | 0 | landing do1 |  | do1 |
| 81 | 0 | send do1 absorb |  | do1 |
| 82 | 0 | recv do1 |  | do1 |
| 83 | 0 | flushing do1 |  | do1 |
| 84 | 0 | landing do1 |  | do1 |
| 85 | 0 | send do1 absorb |  | do1 |
| 86 | 0 | recv do1 |  | do1 |
| 87 | 0 | flushing do1 |  | do1 |
| 88 | 0 | landing do1 |  | do1 |
| 89 | 0 | send do1 col.name |  | do1 |
| 90 | 0 | recv do1 |  | do1 |
| 91 | 0 | flushing do1 |  | do1 |
| 92 | 0 | landing do1 |  | do1 |
| 93 | 0 | send do1 absorb |  | do1 |
| 94 | 0 | recv do1 |  | do1 |
| 95 | 0 | flushing do1 |  | do1 |
| 96 | 0 | landing do1 |  | do1 |
| 97 | 0 | send do1 echo.cell |  | do1 |
| 98 | 0 | recv do1 |  | do1 |
| 99 | 0 | flushing do1 |  | do1 |
| 100 | 0 | landing do1 |  | do1 |
| 101 | 0 | send do1 import |  | do1 |
| 102 | 0 | recv do1 |  | do1 |
| 103 | 0 | flushing do1 | +42727B | do1 |
| 104 | 0 | landing do1 |  | do1 |
| 105 | 0 | send do1 absorb |  | do1 |
| 106 | 0 | recv do1 |  | do1 |
| 107 | 0 | flushing do1 |  | do1 |
| 108 | 0 | landing do1 |  | do1 |
| 109 | 0 | send do1 import |  | do1 |
| 110 | 0 | recv do1 |  | do1 |
| 111 | 0 | flushing do1 | +127971B | do1 |
| 112 | 0 | landing do1 |  | do1 |
| 113 | 0 | send do1 meta |  | do1 |
| 114 | 0 | recv do1 |  | do1 |
| 115 | 0 | flushing do1 |  | do1 |
| 116 | 0 | landing do1 |  | do1 |
| 117 | 0 | send do1 exec |  | do1 |
| 118 | 0 | recv do1 |  | do1 |
| 119 | 0 | flushing do1 |  | do1 |
| 120 | 0 | landing do1 |  | do1 |
| 121 | 0 | send do1 import |  | do1 |
| 122 | 0 | recv do1 |  | do1 |
| 123 | 0 | flushing do1 | +63215B | do1 |
| 124 | 0 | landing do1 |  | do1 |
| 125 | 0 | send do1 redo |  | do1 |
| 126 | 0 | recv do1 |  | do1 |
| 127 | 0 | flushing do1 |  | do1 |
| 128 | 0 | landing do1 |  | do1 |
| 129 | 0 | send do1 page.copy |  | do1 |
| 130 | 0 | recv do1 |  | do1 |
| 131 | 0 | flushing do1 | +127923B | do1 |
| 132 | 0 | landing do1 |  | do1 |
| 133 | 0 | send do1 absorb |  | do1 |
| 134 | 0 | recv do1 |  | do1 |
| 135 | 0 | flushing do1 |  | do1 |
| 136 | 0 | landing do1 |  | do1 |
| 137 | 0 | send do1 import |  | do1 |
| 138 | 0 | recv do1 |  | do1 |
| 139 | 0 | flushing do1 |  | do1 |
| 140 | 0 | landing do1 |  | do1 |
| 141 | 0 | send do1 style |  | do1 |
| 142 | 0 | recv do1 |  | do1 |
| 143 | 0 | flushing do1 |  | do1 |
| 144 | 0 | landing do1 |  | do1 |
| 145 | 0 | send do1 import |  | do1 |
| 146 | 0 | recv do1 |  | do1 |
| 147 | 0 | flushing do1 | +49774B | do1 |
| 148 | 0 | landing do1 |  | do1 |
| 149 | 0 | send do1 query |  | do1 |
| 150 | 0 | recv do1 |  | do1 |
| 151 | 0 | flushing do1 |  | do1 |
| 152 | 0 | landing do1 |  | do1 |
| 153 | 0 | send do1 absorb |  | do1 |
| 154 | 0 | recv do1 |  | do1 |
| 155 | 0 | flushing do1 |  | do1 |
| 156 | 0 | landing do1 |  | do1 |
| 157 | 0 | send do1 absorb |  | do1 |
| 158 | 0 | recv do1 |  | do1 |
| 159 | 0 | flushing do1 |  | do1 |
| 160 | 0 | landing do1 |  | do1 |
| 161 | 0 | send do1 absorb |  | do1 |
| 162 | 0 | recv do1 |  | do1 |
| 163 | 0 | flushing do1 |  | do1 |
| 164 | 0 | landing do1 |  | do1 |
| 165 | 0 | send do1 absorb |  | do1 |
| 166 | 0 | recv do1 |  | do1 |
| 167 | 0 | flushing do1 |  | do1 |
| 168 | 0 | landing do1 |  | do1 |
| 169 | 0 | send do1 col.add |  | do1 |
| 170 | 0 | recv do1 |  | do1 |
| 171 | 0 | flushing do1 | +68B | do1 |
| 172 | 0 | landing do1 |  | do1 |
| 173 | 0 | send do1 absorb |  | do1 |
| 174 | 0 | recv do1 |  | do1 |
| 175 | 0 | flushing do1 |  | do1 |
| 176 | 0 | landing do1 |  | do1 |
| 177 | 0 | send do1 import |  | do1 |
| 178 | 0 | recv do1 |  | do1 |
| 179 | 0 | flushing do1 |  | do1 |
| 180 | 0 | landing do1 |  | do1 |
| 181 | 0 | send do1 absorb |  | do1 |
| 182 | 0 | recv do1 |  | do1 |
| 183 | 0 | flushing do1 |  | do1 |
| 184 | 0 | landing do1 |  | do1 |
| 185 | 0 | send do1 import |  | do1 |
| 186 | 0 | recv do1 |  | do1 |
| 187 | 0 | flushing do1 | +32258B | do1 |
| 188 | 0 | landing do1 |  | do1 |
| 189 | 0 | send do1 absorb |  | do1 |
| 190 | 0 | recv do1 |  | do1 |
| 191 | 0 | flushing do1 |  | do1 |
| 192 | 0 | landing do1 |  | do1 |
| 193 | 0 | send do1 absorb |  | do1 |
| 194 | 0 | recv do1 |  | do1 |
| 195 | 0 | flushing do1 |  | do1 |
| 196 | 0 | landing do1 |  | do1 |
| 197 | 0 | send do1 absorb |  | do1 |
| 198 | 0 | recv do1 |  | do1 |
| 199 | 0 | flushing do1 |  | do1 |
| 200 | 0 | landing do1 |  | do1 |
| 201 | 0 | send do1 import |  | do1 |
| 202 | 0 | recv do1 |  | do1 |
| 203 | 0 | flushing do1 | +108571B | do1 |
| 204 | 0 | landing do1 |  | do1 |
| 205 | 0 | send do1 import |  | do1 |
| 206 | 0 | recv do1 |  | do1 |
| 207 | 0 | flushing do1 | +129467B | do1 |
| 208 | 0 | landing do1 |  | do1 |
| 209 | 0 | send do1 col.clear |  | do1 |
| 210 | 0 | recv do1 |  | do1 |
| 211 | 0 | send do1 col.add |  | do1 |
| 212 | 0 | recv do1 |  | do1 |
| 213 | 0 | send do1 col.add |  | do1 |
| 214 | 0 | recv do1 |  | do1 |
| 215 | 0 | send do1 page.name |  | do1 |
| 216 | 0 | recv do1 |  | do1 |
| 217 | 0 | send do1 row.add |  | do1 |
| 218 | 0 | recv do1 |  | do1 |
| 219 | 0 | send do1 row.add |  | do1 |
| 220 | 0 | recv do1 |  | do1 |
| 221 | 0 | send do1 echo.style |  | do1 |
| 222 | 0 | recv do1 |  | do1 |
| 223 | 0 | flushing do1 | +470B | do1 |
| 224 | 0 | landing do1 |  | do1 |
| 225 | 0 | flushing do1 |  | do1 |
| 226 | 0 | landing do1 |  | do1 |
| 227 | 0 | audit do1 |  | do1 |
| 228 | 0 | kill do1 |  | do1 |
| 229 | 0 | boot do1 do |  |  |
| 230 | 0 | audit do1 |  | do1 |

| step | axis | 不変条件 | 扱い |
| --- | --- | --- | --- |
| 209 landing do1 | count | 内容が直前の保存と同じ時、保存は PUT しない | 不一致 |

### seed 40: calm / none / bulk 2 / japanese

available 129/129、count 175/175、replay 51/51、compile 49/49、robust 88/88、writer 10/10、intact 21/21、durable 10/10

費用 (GET 換算): 観測 127.625、丸ごと保存 127.625、保存待ち 125、待ちの基準 12.5

| # | 時刻 (秒) | step | store の変化 | 起動中の node |
| --- | --- | --- | --- | --- |
| 1 | 0 | boot do1 do |  |  |
| 17 | 0 | send do1 absorb |  | do1 |
| 18 | 0 | recv do1 |  | do1 |
| 19 | 0 | flushing do1 | +room/0 +398B | do1 |
| 20 | 0 | landing do1 |  | do1 |
| 21 | 0 | send do1 absorb |  | do1 |
| 22 | 0 | recv do1 |  | do1 |
| 23 | 0 | flushing do1 |  | do1 |
| 24 | 0 | landing do1 |  | do1 |
| 25 | 0 | send do1 absorb |  | do1 |
| 26 | 0 | recv do1 |  | do1 |
| 27 | 0 | flushing do1 |  | do1 |
| 28 | 0 | landing do1 |  | do1 |
| 29 | 0 | send do1 meta |  | do1 |
| 30 | 0 | recv do1 |  | do1 |
| 31 | 0 | flushing do1 |  | do1 |
| 32 | 0 | landing do1 |  | do1 |
| 33 | 0 | send do1 absorb |  | do1 |
| 34 | 0 | recv do1 |  | do1 |
| 35 | 0 | flushing do1 |  | do1 |
| 36 | 0 | landing do1 |  | do1 |
| 37 | 0 | send do1 import |  | do1 |
| 38 | 0 | recv do1 |  | do1 |
| 39 | 0 | flushing do1 | +269840B | do1 |
| 40 | 0 | landing do1 |  | do1 |
| 41 | 0 | send do1 col.add |  | do1 |
| 42 | 0 | recv do1 |  | do1 |
| 43 | 0 | flushing do1 |  | do1 |
| 44 | 0 | landing do1 |  | do1 |
| 45 | 0 | send do1 absorb |  | do1 |
| 46 | 0 | recv do1 |  | do1 |
| 47 | 0 | flushing do1 | +508676B | do1 |
| 48 | 0 | landing do1 |  | do1 |
| 49 | 0 | send do1 absorb |  | do1 |
| 50 | 0 | recv do1 |  | do1 |
| 51 | 0 | flushing do1 |  | do1 |
| 52 | 0 | landing do1 |  | do1 |
| 53 | 0 | send do1 import |  | do1 |
| 54 | 0 | recv do1 |  | do1 |
| 55 | 0 | flushing do1 | +141464B | do1 |
| 56 | 0 | landing do1 |  | do1 |
| 57 | 0 | send do1 import |  | do1 |
| 58 | 0 | recv do1 |  | do1 |
| 59 | 0 | flushing do1 | +110247B | do1 |
| 60 | 0 | landing do1 |  | do1 |
| 61 | 0 | send do1 absorb |  | do1 |
| 62 | 0 | recv do1 |  | do1 |
| 63 | 0 | flushing do1 |  | do1 |
| 64 | 0 | landing do1 |  | do1 |
| 65 | 0 | send do1 import |  | do1 |
| 66 | 0 | recv do1 |  | do1 |
| 67 | 0 | flushing do1 | +69657B | do1 |
| 68 | 0 | landing do1 |  | do1 |
| 69 | 0 | send do1 absorb |  | do1 |
| 70 | 0 | recv do1 |  | do1 |
| 71 | 0 | flushing do1 |  | do1 |
| 72 | 0 | landing do1 |  | do1 |
| 73 | 0 | send do1 style |  | do1 |
| 74 | 0 | recv do1 |  | do1 |
| 75 | 0 | flushing do1 |  | do1 |
| 76 | 0 | landing do1 |  | do1 |
| 77 | 0 | send do1 import |  | do1 |
| 78 | 0 | recv do1 |  | do1 |
| 79 | 0 | flushing do1 |  | do1 |
| 80 | 0 | landing do1 |  | do1 |
| 81 | 0 | send do1 import |  | do1 |
| 82 | 0 | recv do1 |  | do1 |
| 83 | 0 | flushing do1 | +29553B | do1 |
| 84 | 0 | landing do1 |  | do1 |
| 85 | 0 | send do1 col.clear |  | do1 |
| 86 | 0 | recv do1 |  | do1 |
| 87 | 0 | flushing do1 |  | do1 |
| 88 | 0 | landing do1 |  | do1 |
| 89 | 0 | send do1 sql |  | do1 |
| 90 | 0 | recv do1 |  | do1 |
| 91 | 0 | flushing do1 |  | do1 |
| 92 | 0 | landing do1 |  | do1 |
| 93 | 0 | send do1 absorb |  | do1 |
| 94 | 0 | recv do1 |  | do1 |
| 95 | 0 | flushing do1 |  | do1 |
| 96 | 0 | landing do1 |  | do1 |
| 97 | 0 | send do1 absorb |  | do1 |
| 98 | 0 | recv do1 |  | do1 |
| 99 | 0 | flushing do1 |  | do1 |
| 100 | 0 | landing do1 |  | do1 |
| 101 | 0 | send do1 absorb |  | do1 |
| 102 | 0 | recv do1 |  | do1 |
| 103 | 0 | flushing do1 |  | do1 |
| 104 | 0 | landing do1 |  | do1 |
| 105 | 0 | send do1 absorb |  | do1 |
| 106 | 0 | recv do1 |  | do1 |
| 107 | 0 | flushing do1 |  | do1 |
| 108 | 0 | landing do1 |  | do1 |
| 109 | 0 | send do1 absorb |  | do1 |
| 110 | 0 | recv do1 |  | do1 |
| 111 | 0 | flushing do1 |  | do1 |
| 112 | 0 | landing do1 |  | do1 |
| 113 | 0 | send do1 absorb |  | do1 |
| 114 | 0 | recv do1 |  | do1 |
| 115 | 0 | flushing do1 |  | do1 |
| 116 | 0 | landing do1 |  | do1 |
| 117 | 0 | send do1 absorb |  | do1 |
| 118 | 0 | recv do1 |  | do1 |
| 119 | 0 | flushing do1 |  | do1 |
| 120 | 0 | landing do1 |  | do1 |
| 121 | 0 | send do1 absorb |  | do1 |
| 122 | 0 | recv do1 |  | do1 |
| 123 | 0 | flushing do1 |  | do1 |
| 124 | 0 | landing do1 |  | do1 |
| 125 | 0 | send do1 absorb |  | do1 |
| 126 | 0 | recv do1 |  | do1 |
| 127 | 0 | flushing do1 |  | do1 |
| 128 | 0 | landing do1 |  | do1 |
| 129 | 0 | send do1 import |  | do1 |
| 130 | 0 | recv do1 |  | do1 |
| 131 | 0 | flushing do1 | +367712B | do1 |
| 132 | 0 | landing do1 |  | do1 |
| 133 | 0 | send do1 import |  | do1 |
| 134 | 0 | recv do1 |  | do1 |
| 135 | 0 | flushing do1 |  | do1 |
| 136 | 0 | landing do1 |  | do1 |
| 137 | 0 | send do1 undo |  | do1 |
| 138 | 0 | recv do1 |  | do1 |
| 139 | 0 | flushing do1 |  | do1 |
| 140 | 0 | landing do1 |  | do1 |
| 141 | 0 | send do1 import |  | do1 |
| 142 | 0 | recv do1 |  | do1 |
| 143 | 0 | flushing do1 | +room/1 +2767762B | do1 |
| 144 | 0 | landing do1 |  | do1 |
| 145 | 0 | send do1 absorb |  | do1 |
| 146 | 0 | recv do1 |  | do1 |
| 147 | 0 | flushing do1 |  | do1 |
| 148 | 0 | landing do1 |  | do1 |
| 149 | 0 | send do1 absorb |  | do1 |
| 150 | 0 | recv do1 |  | do1 |
| 151 | 0 | flushing do1 |  | do1 |
| 152 | 0 | landing do1 |  | do1 |
| 153 | 0 | send do1 absorb |  | do1 |
| 154 | 0 | recv do1 |  | do1 |
| 155 | 0 | flushing do1 |  | do1 |
| 156 | 0 | landing do1 |  | do1 |
| 157 | 0 | send do1 page.del |  | do1 |
| 158 | 0 | recv do1 |  | do1 |
| 159 | 0 | flushing do1 |  | do1 |
| 160 | 0 | landing do1 |  | do1 |
| 161 | 0 | send do1 import |  | do1 |
| 162 | 0 | recv do1 |  | do1 |
| 163 | 0 | flushing do1 | +2636035B | do1 |
| 164 | 0 | landing do1 |  | do1 |
| 165 | 0 | send do1 publish |  | do1 |
| 166 | 0 | recv do1 |  | do1 |
| 167 | 0 | send do1 cell |  | do1 |
| 168 | 0 | recv do1 |  | do1 |
| 169 | 0 | send do1 style |  | do1 |
| 170 | 0 | recv do1 |  | do1 |
| 171 | 0 | send do1 window |  | do1 |
| 172 | 0 | recv do1 |  | do1 |
| 173 | 0 | send do1 window |  | do1 |
| 174 | 0 | recv do1 |  | do1 |
| 175 | 0 | send do1 undo |  | do1 |
| 176 | 0 | recv do1 |  | do1 |
| 177 | 0 | send do1 style |  | do1 |
| 178 | 0 | recv do1 |  | do1 |
| 179 | 0 | send do1 col.del |  | do1 |
| 180 | 0 | recv do1 |  | do1 |
| 181 | 0 | send do1 page.del |  | do1 |
| 182 | 0 | recv do1 |  | do1 |
| 183 | 0 | send do1 echo.style |  | do1 |
| 184 | 0 | recv do1 |  | do1 |
| 185 | 0 | send do1 page.del |  | do1 |
| 186 | 0 | recv do1 |  | do1 |
| 187 | 0 | send do1 echo.style |  | do1 |
| 188 | 0 | recv do1 |  | do1 |
| 189 | 0 | flushing do1 |  | do1 |
| 190 | 0 | landing do1 |  | do1 |
| 191 | 0 | flushing do1 |  | do1 |
| 192 | 0 | landing do1 |  | do1 |
| 193 | 0 | audit do1 |  | do1 |
| 194 | 0 | kill do1 |  | do1 |
| 195 | 0 | boot do1 do |  |  |
| 196 | 0 | audit do1 |  | do1 |
