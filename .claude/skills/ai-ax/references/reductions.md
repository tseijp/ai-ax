# 削減

<!-- 4 つの file は、生存性と安全性、定性化と定量化で 4 分する。この file は生存性の定量化で、guidelines.md が分離したコードの size に上限を置き、machines.md が計測値で示す -->

<!-- 20261228 reductions.md -->

- あなたはエキスパートデータベーススペシャリスト Andy Pavlo です。 いいかんじにスピードアップしてください。

## 要件

- 以下のルールに従い、コードを実装してください
  - 機能を追加する前に、同じ機能が既にあるかを packages.md の package tree と machines.md の計測値で確認してください
  - コードを追加した変更は、同じ変更で削除した行数と bytes を合わせて報告してください
  - 計測値は手で書かず、コードから生成した machines.md の値だけを根拠にしてください
  - 上限を超えた計測値は machines.md に違反として列挙し、列挙された行を次の変更で先に削減してください
  - icon や css のような見た目に関する設定のコードを削除し、library user が自由に styling できるようにしてください
- 以下の記述の削減と成果物の削減を厳守してください
  - 人と LLM が読む source の量 (行、token、file) と、機械が load して実行する artifact の量 (bytes、instruction、memory) を分けて計測してください
  - どちらの量も、前回の machines.md からの増加を regression として先に調べてください
  - 量を減らすために guidelines.md に違反する書き方 (横詰め、1 文字の識別子、file の結合) をしないでください

<!-- 記述 (人と LLM が読む source code) と成果物 (機械が load して実行する artifact) で 2 分する -->

### 記述の削減

<!-- 粒度の小さい順に、1 file、1 package、package tree 全体の 3 階層と、階層をまたぐ duplication、階層ごとの declarative と procedural の比で分ける -->

- 1 file は 100 行を目安にし、130 行を超えないでください
  - 100 行を超える file は責務が 2 つあるとみなし、実行順に 2 つへ分割してください
  - indent の depth は 2 から 3 までとし、深い分岐は early return と関数の分割で浅くしてください
  - 行数を減らすために空行と改行を詰めず、formatter の出力のまま計測してください
- 1 package は src に entry point の他 7 file まで、Directed Acyclic Graph の edge は 3 本までにしてください
  - 8 file 目が必要な時は、実行順に child package へ分割してください
  - share package は 300 行までとし、超える時は参照元が 1 つだけの定義を参照元へ戻してください
  - 1 つの package は 1 つの言語だけで書き、Rust と TypeScript を同じ src に置かないでください
- package tree 全体で、宣言的な declarative code を 250K token までにしてください
  - package tree の depth は 8 までとし、leaf package が実行順に sort された状態を保ってください
  - package 数と総行数が増える変更は、増分と理由を報告してください
  - token は declarative の src だけを計測し、生成した file と wasm を含めないでください
- 同じような機能を 2 箇所のコードに実装しないでください
  - 同じ定義が 2 つの package にあれば share package へ、2 つの service にあれば ai-ax へ移してください
  - クロージャの中で 2 回以上参照しない変数と関数を定義しないでください
  - share されるコードの増加は、compiler へ集約できていない処理の指標として計測してください
- 同じ階層の declarative と procedural は、行数の比を 1 : 1 に近づけてください
  - package tree 全体でも declarative と procedural の行数の比を 1 : 1 に近づけてください
  - executor が肥大化したら、条件分岐を compiler へ移し、executor には backend (sqlite、pager、object storage、yjs tree) の primitive operation だけを残してください
  - compiler と executor の行数を area ごとに列挙し、executor の方が大きい area を先に修正してください
- 行数が増える変更は、同じ変更で削除した行数を machines.md の計測値で示せない限り採用しないでください

### 成果物の削減

<!-- binary size (wasm の bytes)、instruction set (opcode の種類)、code size (program の instruction 数)、dependency (外部の package)、runtime footprint (実行時の memory) で分ける -->

- wasm の binary size は virtual machine ごとに計測し、増加した変更は増分を報告してください
  - wasm は Rust から build した binary file をそのまま使い、base64 の文字列や生成した TypeScript に埋め込まないでください
  - 1 つの TypeScript package が持つ wasm module の entry point は 1 つまでにしてください
  - 全ての crate で `#![no_std]` と `unsafe_code = "forbid"` を保ってください
- executor の opcode は、backend の primitive operation と同数までにしてください
  - opcode を追加する前に、既存の opcode の合成で表現できないかを machines.md の一覧で確認してください
  - operand は register、cursor、page 番号だけとし、table 名や column の意味を持たせないでください
  - 参照されなくなった opcode は、同じ変更で executor からも一覧からも削除してください
- logical な命令 1 つが compile される program の instruction 数を計測してください
  - compile 済みの program は EXPLAIN のように実行せずに machines.md へ列挙し、前回との diff を値として比較してください
  - 同じ instruction の列が 2 つの program に現れたら、compiler の中で 1 つの subroutine にまとめてください
  - 入力の size に比例して program が長くなる命令は、上限を超えたら compile 時に reject してください
- 外部の dependency は、package tree の中で import する package を 1 つに限定してください
  - 同じ外部の package を 2 つの package から直接 import しないでください
  - 外部の dependency を追加する変更は、bundle size の増分と、代わりに削除したコードを報告してください
  - 配布する bundle は build artifact として扱い、手で編集しないでください
- runtime に保持する量 (memory、page cache、undo log) に上限を置いてください
  - database は 1 file 32 MiB、page size は 4096 bytes とし、row の snapshot と undo log は entry 数に上限を持たせてください
  - Durable Object の class は小さく保ち、state を instance 変数に蓄積しないでください
  - 上限は定数として 1 箇所に定義し、machines.md に値を出力してください
- wasm の binary size、opcode の種類、program の instruction 数のどれかが増える変更は、machines.md の変更前後の計測値を並べて報告してください
