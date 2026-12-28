# 削減

<!-- 4 つの file は、生存性と安全性、定性化と定量化で 4 分する。この file は生存性の定量化で、guidelines.md が分けたコードの量に上限を置き、machines.md が数で示す -->

<!-- 20261228 reductions.md -->

- 以下のルールに従い、コードを実装してください
  - 機能を足す前に、同じ機能が既にあるかを packages.md の木と machines.md の数で確かめてください
  - コードを足した変更は、同じ変更で減らした行数と bytes を合わせて報告してください
  - 数は手で書かず、コードから生成した machines.md の値だけを根拠にしてください
  - 上限を超えた数は machines.md に違反として並べ、並んだ行を次の変更で先に減らしてください
- 以下の記述の削減と成果物の削減を厳守してください
  - 人と LLM が読む量 (行、token、file) と、機械が運んで動かす量 (bytes、命令、memory) を分けて数えてください
  - どちらの量も、前回の machines.md より増えた場所を先に疑ってください
  - 量を減らすために規則を破る書き方 (横詰め、1 文字の名前、file の結合) をしないでください

<!-- 記述 (人と LLM が読むコード) と成果物 (機械が運んで動かすもの) で 2 分する -->

### 記述の削減

<!-- 小さい単位から順に、1 file、1 package、木の全体の 3 段と、段をまたぐ重複、段ごとの釣り合いで分ける -->

- 1 file は 100 行を目安にし、130 行を超えないでください
  - 100 行を超える file は責務が 2 つあると疑い、処理の順に 2 つへ分けてください
  - indent は 2 段から 3 段までとし、深くなる分岐は early return と関数の分割で浅くしてください
  - 行を減らすために空行と改行を詰めず、formatter が出す形のまま数えてください
- 1 package は src に入口の他 7 file まで、辺は 3 本までにしてください
  - 8 file 目が要る時は、処理の順に子の package へ分けてください
  - share は 300 行までとし、超える時は使う側が 1 つだけの定義を使う側へ戻してください
  - 1 つの package は 1 つの言語だけで書き、Rust と TypeScript を同じ src に置かないでください
- 木の全体は、宣言的な declarative code を 250K token までにしてください
  - 深さは 8 段までとし、葉が処理の順に並ぶように保ってください
  - package の数と行数の合計が増える変更は、増えた数と理由を報告してください
  - token は declarative の src だけを数え、生成した file と wasm を含めないでください
- 同じ機能を 2 つの場所に書かないでください
  - 同じ定義が 2 つの package にあれば share へ、2 つの service にあれば ai-ax へ移してください
  - クロージャの中で 2 回以上使わない変数と関数を定義しないでください
  - share されるコードが増えることは、compiler に寄せ切れていない印として数えてください
- 同じ階層の declarative と procedural は、同じくらいの行数に保ってください
  - 木の全体でも declarative と procedural の行数を一対一に近づけてください
  - executor が大きくなったら、条件分岐を compiler へ移し、executor には装置への操作だけを残してください
  - compiler と executor の行数を area ごとに並べ、executor の方が大きい area を先に直してください
- 行数が増える変更は、同じ変更で消した行数を machines.md の数で示せない限り入れないでください

### 成果物の削減

<!-- 運ぶ量 (wasm の bytes)、語彙の量 (命令の種類)、文の量 (program の長さ)、借りる量 (外部の package)、持つ量 (動いている間の memory) で分ける -->

- wasm は machine ごとに bytes を数え、増えた変更は増えた量を報告してください
  - wasm は Rust から作った file をそのまま置き、base64 の文字列や生成した TypeScript に埋めないでください
  - 1 つの TypeScript の package が持つ wasm の入口は 1 つまでにしてください
  - 全ての crate で `#![no_std]` と `unsafe_code = "forbid"` を保ってください
- executor が受ける命令の種類は、装置への操作の数だけにしてください
  - 命令を足す前に、既にある命令の組で書けないかを machines.md の一覧で確かめてください
  - 命令は register、cursor、番号だけで書き、table の名前や列の意味を持たせないでください
  - 使われなくなった命令は、同じ変更で executor からも一覧からも消してください
- logical な命令 1 つが作る program の長さを数えてください
  - compile 済みの program は実行せずに machines.md に一覧にし、前回と値として比べてください
  - 同じ並びが 2 つの program に現れたら、compiler の中で 1 つの部品にしてください
  - 入力の大きさで program が長くなる命令は、上限を超えたら compile の時点で断ってください
- 外部の package は、木の中で使う場所を 1 つに決めてください
  - 同じ外部の package を 2 つの package から直接 import しないでください
  - 外部の package を足す変更は、足した bytes と、代わりに消したコードを報告してください
  - 配布する bundle は生成物として扱い、手で編集しないでください
- 動いている間に持つ量 (memory、page、控え) に上限を置いてください
  - database は 1 file 32 MiB、page は 4096 bytes とし、行の写しと取り消しの控えは件数に上限を持たせてください
  - Durable Object の class は小さく保ち、状態を class の変数に溜めないでください
  - 上限は定数として 1 箇所に置き、machines.md に値を出してください
- wasm の bytes、命令の種類、program の長さのどれかが増える変更は、machines.md の前後の数を並べて報告してください
