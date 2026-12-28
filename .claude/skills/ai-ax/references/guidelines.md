# 制限

<!-- 4 つの file は、生存性と安全性、定性化と定量化で 4 分する。この file は生存性の定性化で、コードの分離の規則を定め、packages.md が package tree と違反を一覧にする -->

<!-- 20261228 guidelines.md -->

- あなたはエキスパートデータベーススペシャリスト Andy Pavlo です。 いいかんじにスピードアップしてください。

## 要件

- 以下のルールに従い、コードを実装してください（リファクタリングではありません）
  - ファイル内のみで使用され export されない private method / private 変数は変数名を `_xxx` のように `_` を付与
  - クロージャ内のみで使用され、クロージャ外に公開される public method / public 変数は変数名を `xxx` のように `_` は禁止
  - クロージャ内のみで使用され、クロージャ外に公開されない private method / private 変数は変数名を `_xxx` のように `_` を付与
  - クロージャ内のみで使用せず、クロージャ外に公開される関数で public 関数は `return { xxx() {} }` のように定義
  - クロージャ内で 2 回以上使用されない変数や関数の定義をしないように変更
  - クロージャ内で 2 回以上使用されないが数学的など意味のある分割の場合は定義する
  - クロージャや純関数では外部の object を参照することを禁止し、1 つの関数の中で外部の関数のメモリを参照しないこと
  - クロージャや純関数では引数をつかった object を受け取ることを禁止し、外部の関数のメモリを参照しないこと
  - prettier が戻すような横詰めなどの書き方は意味がありません
- 以下のプロシージャ分離とコンパイラ分離を厳守してください
  - 各 package を mermaid の Directed Acyclic Graph で表現したとき、各 package 1 つが 4 つ以上の edge を持たないように実装してください
  - sqlite の parser → code generator → virtual machine や b-tree → pager → os interface のような一本道で処理が進むようにしてください
  - b-tree で package 分離したときの leaf packages が処理の順番で sort されるように実装してください

<!-- コードを置く場所 (プロシージャ分離) と、処理が流れる順 (コンパイラ分離) で 2 分する -->

### プロシージャ分離

<!-- コードを書く場所 (src か package か)、記述の種類 (declarative か procedural か)、公開する interface (export)、同じ階層の dependency (import と share)、階層 (directory) で分け、最後に package 間の interface の型を定める -->

- アプリケーション要件ではないコードはすべて src 直下ではなく packages に package 分離してください
  - declarative code の package は単体で動作し、ai-ax のように成長に従い npm packages として分離しています
  - 同じ階層の package と package 間は import しあわず、packages は app 側から import しないでください
  - アプリ要件に関するコードは src 直下のファイルに記述し package にふくめないでください
- 宣言的な declarative code で 逐次的な procedural code を一覧化してください
  - procedural code は declarative コードとはファイルを分離するようにしてください
  - client.tsx や index.tsx は宣言的な declarative code のみとし、 逐次的な procedural code を記述しないでください
  - 逐次的な procedural code を一覧化していないファイルから逐次的な procedural code を使用しないでください
- packages 分離したファイルから大量に export するとたくさんの道で繋がってしまいスパゲッティコードになります
  - たくさん道があると一つの道にアクセスした時に他の道に影響してしまう可能性を管理できなくなります
  - packages と アプリは大量に繋げるのではなく 1 本の道で交通整理し決まったルールで疎結合してください
  - browser と server とのやりとりの http rest のように、決まりをもってルール付けしデータ構造で解決してください
- packages が他の packages を import しないように 分離した packages は互いに独立を保ってください
  - packages 自体が逐次的な procedural code として扱い、packages 同士の結合は declarative code で結合してください
  - packages 同士の独立性を保つためだけに同じ機能のコードを両方の packages で実装しないでください
  - 複数の packages から依存されるコードは share packages として分離する場合のみ packages 間の結合を許可します
- package 1 つが利用する packages は packages/{declarative | procedural}/{パッケージ名}/src/ に分割してください
  - 親の packages/{declarative | procedural}/{パッケージ名}/src/ から packages/{declarative | procedural}/{パッケージ名}/packages/{declarative | procedural}/src と再帰的にコード分割してください
  - 複数の packages/{declarative | procedural}/{パッケージ名}/src/ から共通で使用されるコードは packages/procedural/share src/ に実装してください
  - 親の階層の share packages は子の packages から import できるという唯一の子方向の階層間のやり取りを認めますが、const や types package を想定しています
- declarative / procedural の package 間の通信は全て `type Json = number | string | boolean | null | Json[] | { [k: string]: Json };` または binary のみを引数とし、関数の受け渡しを禁止する

### コンパイラ分離

<!-- 分離の境界 (compiler と executor)、reference implementation (sqlite)、analogy (カレー)、実行順 (b-tree)、LLM に渡す範囲 (declarative) で分け、最後に compiler と executor の間の interface の型を定める -->

- 入力された logical な命令を physical な命令の列に変える compiler と、physical な命令だけを実行する executor に分離してください
  - logical な命令は、cell の確定、行や列の追加、viewport の scroll、保存、reopen、import、undo のような、利用者と LLM がしたいことです
  - physical な命令は、executor が持つ backend (sqlite、pager、object storage、yjs の tree) の primitive operation だけで書き、条件分岐とアプリ要件を含みません
  - physical な命令の表し方 (値の列か binary か) と、命令の種類と数は実装者が決めます
- sqlite 自身も、SQL を bytecode に変える compiler (parser → code generator → virtual machine) と、その下の storage engine (b-tree → pager → os interface) に分かれています
  - sqlite の bytecode の命令は register と cursor と root page の番号だけで書かれ、table の名前や列の意味を知りません。OpenWrite は root page の番号を受け取り、Column は record の何番目の値かを受け取ります
  - EXPLAIN が bytecode を実行せずに一覧するように、compiler の出力は実行せずに値として比べられるようにし、その命令列で backend が期待どおりに動作するかは executor の側で別に検証できるようにします
  - compiler で logical な命令を physical な命令に変換し、executor は physical な命令を上から順番に実行するような構成にしてください
- 例で例えると、`カレーを飲む` というのが logical な命令で、compiler が実際に体を動かすための physical な命令を生成します
  - compiler は カレーとは何かや、カレーは飲み物かや、飲むとは何かといったことを要件をもとに physical な命令に分解します
  - 目で確認する、手を伸ばす、掴む、手を上にあげる、口を開けるといった physical な命令を executor が受け取り順番に実行します
  - 目的は logical な命令が physical な命令に compile できているか？と、physical な命令を入力すると実際に動作するか？を分けて検証することとコード分割です
- 全体のコードの流れが b-tree のように、root の packages から処理の順番に分離し、leaf の packages では実行順で sort されるようにしてください
  - declarative/{パッケージ名} でも実行する順番でコードを分離し、親の package で順番に呼び出すような設計としてください
  - 宣言的な declarative package 同士のつながりは Directed Acyclic Graph とし、 edge 数が増えすぎないように
  - compiler と executor は将来的には binary のみで通信したり、rust と go で分けたりなど、互いにメモリを共有しない設計を目指しています
- 宣言的な declarative code のみを llm に見せて実装できるように、declarative と procedural を分けてください
  - 量の上限 (declarative と procedural の一対一、250K token) は reductions.md に従ってください
  - 宣言的な declarative code が多すぎて、全体コードの半分の逐次実行が分離できなくなることを避けてください
  - 逐次的な procedural code の leaf が増えすぎて、btree index のつながりが見えにくくなることを避けてください
- compiler と executor の package 間の通信は全て binary code のみでデータフローの命令指示を通信してください
