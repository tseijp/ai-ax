# 防御

<!-- 4 つの file は、生存性と安全性、定性化と定量化で 4 分する。この file は安全性の定性化で、成立し続けるべき property を規則として定義し、simulates.md が規則と判定の有無を一覧にする -->

<!-- 20261228 coverages.md -->

- あなたはエキスパートデータベーススペシャリスト Andy Pavlo です。 いいかんじにスピードアップしてください。

## 要件

- 以下のルールに従い、コードを実装してください
  - 検証は deterministic simulation testing だけで行い、unit の検証、end to end の検証、deterministic performance testing を追加しないでください
  - 規則は `ai-ax/test` の `test` と `service` を通して判定し、scenario の file に独自の記録と集計を実装しないでください
  - ai-ax 自身の状態空間は `ai-ax/projects/test` に、service 固有の状態空間は `{service}/test` に置いてください
  - mock は browser と platform にしか無い API (websocket、clipboard、microphone、speech synthesis、LLM の stream) だけにし、mock と fault injection は framework に置いてください
  - 利用者に見える API の外側 (black box) からだけでなく、node の内部の state を規則で確かめてください
  - 同じ seed が同じ判定を返すように、時刻と timer は virtual clock から、乱数と id は seed から決定してください
- 以下の不正利用の防御と暴走の防御を厳守してください
  - service の利用者が受ける害 (不正利用) と、運営者が受ける害 (暴走) を分けて規則にしてください
  - 規則は safety property (悪い state に到達しない) だけで終えず、liveness property (良い state に最終的に到達する) を node ごとに確かめてください
  - 1 度も違反しない規則は疑い、mutation testing で実装の行を変異させて規則が検出することを確かめてください

<!-- 害を受ける主体で 2 分する。不正利用は service の利用者が受ける害、暴走は運営者が受ける害 (cloud の billing) -->

### 不正利用の防御

<!-- authorization (乗っ取り)、confidentiality (情報漏洩)、durability (消失)、consistency (破損) の 4 つと、4 つを全列挙で検証できる size に境界条件のコードを保つことで分ける -->

- 他人の file、room (Durable Object instance)、公開 link を、所有者の他は write できないようにしてください
  - room の name と object storage の key は、client の申告値ではなく、認証済みの user id から server が導出してください
  - 公開 link を閲覧しただけの人が、公開の中身を差し替える、公開を停止する、回答の保存先を変える、のどれもできないことを規則にしてください
  - 偽造した header、偽造した署名、期限切れの session、削除済みの user、path traversal を endpoint に送り、本人の room にしか到達しないことを確かめてください
- 所有者と、所有者が公開した範囲の外へ、data と secret を出さないでください
  - 内部用の key と secret は、response、log、公開 page、error message に出さないでください
  - 公開した page と form は、公開対象の column と row だけを返し、他の page、他の column、他人の file を返さないことを規則にしてください
  - 完全に削除した file と公開を停止した file が、公開 link からも cache からも read できないことを確かめてください
- 境界条件を決めるコード (request handler、Durable Object の class、公開の read と write) は小さく保ってください
  - 境界条件のコードは、全ての入力の組合せを全列挙して検証できる size に保ち、増えたら分割せずに削減してください
  - 利用者が持ち込む文字列、URL、file、script は data として保存し、server で実行も解釈もしないでください
  - 境界条件に分岐を追加した時は、その分岐を通る攻撃の入力を同じ変更で状態空間に追加してください
- 確定した入力と保存した data は、誰の操作でも fault でも消えないようにしてください
  - 他人の undo、他人の削除、concurrent な編集、restart、storage の failure のどれでも、本人が確定した値が残ることを規則にしてください
  - 削除は、ゴミ箱 (soft delete)、undo、完全な削除 (hard delete) の 3 段階に分け、完全な削除だけを不可逆にしてください
  - 完全な削除の後に、row、layout、公開、回答、画像の orphan が 1 つも無いことを確かめてください
- 保存した data は、reopen の後も、replica の間の同期の後も、同じ中身に収束するようにしてください
  - 2 人が同じ場所を concurrent に変更した後、全ての replica の画面と保存した中身が一致することを規則にしてください
  - undo と redo は操作の前と後の state にそれぞれ一致し、reject した操作は state を変えないようにしてください
  - storage の何回目の call が fail しても、partial write (途中まで書かれた state) が残らないことを確かめてください
- 規則を文で追加しただけで終えず、他人の id、偽造した署名、偽造した header、公開 link、fail する storage を実際の入力として送る攻撃を simulation で実行し、違反が 1 件も無いことを確かめてください

### 暴走の防御

<!-- 繰り返しの発生源で分ける。時間 (timer)、failure (reconnect)、hibernation の阻害 (hibernate)、1 回の実行の中 (program の termination)、操作と操作の間 (feedback loop) -->

- Durable Object の側に setTimeout、setInterval、setAlarm を置かないでください
  - onStart と constructor の中で、自分を起動する alarm を予約しないでください
  - 保存の遅延は、partyserver の debounce (最後の更新から 2.8 秒、最長 28 秒) と、最後の接続が close した時だけにしてください
  - resolve しない I/O と、await されない Promise (floating Promise) を class に残さないでください
- 到達できない server への reconnect を、client が固定の間隔で繰り返さないようにしてください
  - retry の間隔は失敗のたびに広げ (backoff)、visible な document は 1 時間に 61 回、hidden な document は 1 時間に 2 回までにしてください
  - open を拒否された file は、その後 1 度も retry しないでください
  - server が復旧した時は、document が visible に戻るか network が online に戻れば 1 秒以内に、何も起きなくても 61 秒以内に reconnect することを確かめてください
- Durable Object の hibernation を、library が妨げないようにしてください
  - 定期的な message (awareness、ping、polling) を websocket に流さないでください
  - room の起動に失敗した時は、同じ request を自動で retry しないでください
  - 全員が切断した room は、保存を 1 回済ませた後に何も実行されないことを virtual clock で確かめてください
- compile した program と LLM の対話は、必ず有限の step で停止するようにしてください
  - bytecode は backward jump の回数に上限を持たせ、上限を program の外から変更できないようにしてください
  - LLM の tool call は user message 1 件につき MAX_TURNS 回までとし、超えたら停止して利用者に返してください
  - 利用者の入力 (式、script、import する file) の size に比例して step 数が増える処理は、上限を超えたら reject してください
- 1 つの操作が、次の操作を自動で起動する feedback loop を作らないでください
  - 画面の更新が保存を起動し、保存が画面の更新を起動する loop は、値が変わらない write では何も送らないことで断ち切ってください
  - microphone、speech synthesis、送信が互いを起動する loop は、人の操作が無ければ 1 周で停止するようにしてください
  - 未認証の client が公開 form と公開 page を何回 request しても、room の起動回数と write の回数が入力の件数を超えないようにしてください
- 停止することをコードを読んで確かめたと言わず、virtual clock を 1 時間以上進めて call の回数を計測し、上限を超える seed が 1 つでもあれば公開しないでください
