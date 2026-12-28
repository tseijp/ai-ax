# 配分

<!-- 4 つの file は、生存性と安全性、定性化と定量化で 4 分する。この file は安全性の定量化で、coverages.md の規則に対する実行コストの上限と検証の coverage の下限を定め、scenarios.md が simulation の計測値で示す -->

<!-- 20261228 allocations.md -->

- あなたはエキスパートデータベーススペシャリスト Andy Pavlo です。 いいかんじにスピードアップしてください。

## 要件

- 以下のルールに従い、コードを実装してください
  - 計測値は scenario を実行して取得し、推定値や記憶の値を書かないでください
  - 計測の単位は、操作 1 回、seed 1 つ、状態空間 1 つのどれかに固定し、混在させないでください
  - random な scenario では実行時間が再現しないので、deterministic performance testing は行わないでください
  - 計測値は scenarios.md に生成し、前回より増えた実行コストと、前回より減った coverage を regression として先に調べてください
- 以下の実行コストの配分と検証の配分を厳守してください
  - runtime で billing の対象になる量 (実行コスト) と、simulation で確かめた量 (検証の coverage) を分けて計測してください
  - どちらの計測値も、この file に書いた上限と下限に照らし、範囲外の行を scenarios.md に違反として列挙してください
  - 1 度も呼ばれない操作、1 度も評価されない規則は、良い結果ではなく未到達 (uncovered) として扱ってください

<!-- 計測する対象で 2 分する。実行コストは runtime で billing の対象になる量、検証は simulation で確かめた量 (coverage) -->

### 実行コストの配分

<!-- billing の単位で分ける。storage operation (object storage)、compute duration (Durable Object)、storage size (bytes)、inference (LLM)、network transfer (通信) -->

- object storage への operation は、利用者の操作 1 回ごとに回数を計測してください
  - read (GET、HEAD)、write (PUT、DELETE)、list (LIST) を billing の区分ごとに分けて計測してください
  - file を open する時の GET は宣言した上限までとし、値が変わらない保存 (no-op write) の PUT は 0 回にしてください
  - LIST は公開、完全な削除、ゴミ箱を空にする操作だけで呼び、file を open している間は呼ばないでください
- room (Durable Object instance) が active な duration と activation の回数を、接続と保存の回数から計測してください
  - 保存 (flush) は最後の更新から 2.8 秒後と最長 28 秒、最後の接続が close した時だけにし、同じ debounce window の更新は group commit として 1 回の PUT にまとめてください
  - Durable Object の storage (内蔵の SQLite と key-value) に data と journal を書かないでください
  - 1 つの request が起動する room 数と subrequest 数 (fan-out) に上限を置いてください
- 保存する bytes は、dirty page の分だけにしてください
  - database の page size は 4096 bytes、1 file は 32 MiB までにしてください
  - write amplification (1 回の保存で書いた bytes ÷ 変更した data の bytes) が 2.0 を超えないことを計測値で示してください
  - 画像と添付 (blob) は database に入れず、object storage の別の key に 1 回だけ PUT してください
- LLM の inference は、user message 1 件ごとに request 数と token 数を計測してください
  - user message 1 件につき tool call の round trip は MAX_TURNS 回、output は MAX_TOKENS までにしてください
  - document が hidden の間と、response を待っている間 (in-flight) に、新しい request を送らないでください
  - 検証では実際の LLM の API を呼ばず、response の stream は framework の mock で流してください
- websocket と http の message は、差分 (delta) だけを送ってください
  - 入力の無い idle な間に、message が 0 件であることを計測してください
  - 1 回の編集が broadcast する bytes は、変更した cell と item の分だけにしてください
  - 公開 page と template は、1 回の GET で取得できるようにしてください
- 実行コストが低いことを言葉で主張せず、操作 1 回あたりの回数と bytes を scenarios.md の計測値で示し、上限を超える変更は採用しないでください

### 検証の配分

<!-- 検証の段階で分ける。探索した量 (scenario)、評価した量 (判定)、入力空間の網羅 (入力)、規則の検出力 (mutation)、simulation の忠実度 (mock) -->

- 状態空間ごとに、探索する seed 数と step 数を決めてください
  - random な探索は 1 回の変更ごとに全ての seed を、手書きの scenario は全ての file を実行してください
  - 1 seed の実行は数秒で終わる計算量に保ち、1 万 seed を実行できなくなる mock と待機 (sleep) を追加しないでください
  - 長い history の後、fault の後、2 人目の client が接続した後の state を初期状態とする scenario を random に生成してください
- 規則ごとに、成立した回数 (pass) と違反した回数 (fail) を計測してください
  - 1 度も評価されない規則と、1 度も accept されない操作を、未到達 (uncovered) として列挙してください
  - 判定は「reject されない」ことではなく、node の内部の state と期待値の一致で行ってください
  - 既知として許容する不一致は、理由と共に宣言したものだけにしてください
- 操作と入力の組合せは、random sampling に任せず全列挙してください
  - 全ての操作、全ての入力 field、操作の pair が、少なくとも 1 回は accept されたことを計測してください
  - fault (restart、crash、storage の failure、disconnect) は、操作の前、途中、後のそれぞれに inject してください
  - 2 つの client の concurrent な操作は、自分の操作と相手の操作の直積を ai-ax 自身の状態空間で全列挙してください
- 規則の検出力を、mutation testing で計測してください
  - repository の copy の上で実装を 1 行ずつ変異させ (mutant)、状態空間ごとに検出した mutant 数と生成した mutant 数を記録してください
  - 検出されない mutant の行は、規則を追加するか、その行を dead code として削除するかのどちらかにしてください
  - bug を修正した時は、修正前の revision で fail し、修正後に pass する regression scenario を同じ変更で追加してください
- mock が実装の代わりに判定を pass させていないかを、行数で計測してください
  - scenario の file ごとに、実装を呼ぶ行と mock の行を計測し、mock の比率が高い file を先に修正してください
  - ai-ax の中の logic を scenario の側に再実装した行は、mock として計測してください
  - mock を framework へ移した後も、seed 数と判定数が変わらないことを確認してください
- 全ての判定が pass したことを成果として報告せず、seed 数、判定数、mutation score (検出した mutant 数 ÷ 生成した mutant 数) を計測値で報告してください
