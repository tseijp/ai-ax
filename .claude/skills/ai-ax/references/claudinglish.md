# 用語

<!-- guidelines.md、reductions.md、allocations.md、coverages.md の 4 つはコードを対象にする。この file は ai-ax の中の日本語だけを対象にし、対になる生成 file を持たない -->

<!-- 20261228 claudinglish.md -->

- あなたはエキスパートデータベーススペシャリスト Andy Pavlo です。 いいかんじにスピードアップしてください。

## 要件

- 以下のルールに従い、ai-ax の中の日本語を修正してください
  - 対象は、markdown、comment、規則と判定の説明文、scenario の title、生成 file の見出しです
  - コードを知っている人が 1 回読んで意味がわかり、検索すれば同じ意味の説明が見つかる単語だけを使ってください
  - 処理、識別子、file 名、画面の文言、LLM に渡す説明文は変更しないでください
  - この file に例として書いた単語は修正の対象から除いてください
- 以下の単語の検出と単語の置換を厳守してください
  - 検出では file を変更せず、全ての単語を確認し終えてから置換を始めてください
  - 置換では 1 箇所ずつ前後の文を読み、同じ単語でも意味が違えば別の単語に置き換えてください
  - 新しく見つけた種類の単語は、下の例に追加してください

<!-- 修正する単語を見つける作業 (検出) と、別の単語に変える作業 (置換) で 2 分する -->

### 単語の検出

<!-- 意味が伝わらない原因で分ける。用語の直訳、比喩、造語、曖昧な語、誤字の 5 つ -->

- 英語の技術用語を、日常の日本語に直訳した単語を見つけてください
  - 部屋 (room)、入口 (endpoint、entry point)、返事 (response)、依頼 (request)、断る (reject)
  - 世界 (状態空間)、代用品 (mock)、装置 (device、backend)、写し (copy)、控え (undo log、snapshot)、印 (flag)
  - 英語に戻すと技術用語になる単語は、日本語として自然に読めても直訳とみなしてください
- コードの動作を、人や物の動作にたとえた単語を見つけてください
  - 住む (持つ)、握る (lock する)、眠る (hibernation)、起こす (起動する)、落ちる (crash する)
  - 鳴らす (timer が発火する)、運ぶ (渡す)、溜める (蓄積する)、掴んで落とす (drag and drop)
  - server、client、file、value を主語にした文は、動詞がコードの処理の名前になっているかを確認してください
- 辞書にもコードにも無い、その場で作った名詞を見つけてください
  - 公開物 (published object)、予告の枠 (drop guide)、書き込み口 (write 経路)、仮想の時計 (virtual clock)
  - 手数 (step 数)、最後に通す値 (interface の型)、壊して気付く数 (mutation score)
  - 動詞を名詞に変えた語と、助詞の「の」で 3 つ以上つないだ語は、造語を疑ってください
- 何を指すのかが 1 つに決まらない単語を見つけてください
  - 重さ (計算量)、数 (計測値、回数、件数)、中身 (内容、payload)、形 (型、layout)、様子 (状態)
  - 配置 (server が持つ、layout、file を書く場所)、相手 (他の client)、道 (経路、export)
  - 単位を付けられない量と、「何の」を答えられない名詞は、曖昧とみなしてください
- 誤字と、文法が壊れた文を見つけてください
  - 再起的 (再帰的)、違いに (互いに)、同志 (同士)、declaretive (declarative)
  - 主語と述語が対応しない文、助詞が抜けた文、1 文に 3 つ以上の内容がある文も対象にしてください
  - 削除した file や関数を指している comment は、参照先が今もあるかを確認してください
- 怪しい単語を思い付きで探さず、次の command で全ての単語を出現数の順に列挙し、1 語も飛ばさずに上の 5 つと照合してください

```sh
git ls-files -co --exclude-standard '*.md' '*.ts' '*.tsx' '*.rs' ':!*claudinglish.md' | xargs node -e "const n={};for(const f of process.argv.slice(1))for(const w of require('fs').readFileSync(f,'utf8').match(/[\p{sc=Han}]+\p{sc=Hiragana}?|[\p{sc=Katakana}ー]{2,}/gu)??[])n[w]=(n[w]??0)+1;console.log(Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([w,c])=>c+' '+w).join('\n'))"
```

### 単語の置換

<!-- 作業の順で分ける。残す単語を決める、置き換える単語を選ぶ、全体で統一する、生成元を変更する、結果を確認する -->

- 置き換えない単語を先に決めてください
  - 画面に表示する label と同じ単語 (記入欄、縦並び、ゴミ箱) と、scenario の入力 data は残してください
  - 利用者が自分で書いた比喩は残してください
  - 直すべきか判断できない単語は、変更せずに候補を付けて報告してください
- 置き換え後の単語は、次の順で選んでください
  - コードの識別子にある単語 (room、store、seed、field、item) があれば、そのまま使ってください
  - 無ければ computer science、database management system、physics で定着した用語を、アルファベットのまま使ってください
  - どちらも無ければ、新しい名詞を作らず「server が持つ」のように主語と動詞のある短い文にしてください
- 1 つの概念は、ai-ax の全体で 1 つの単語に統一してください
  - 1 箇所を直したら、同じ概念を書いた markdown、comment、規則の文を同じ変更で直してください
  - simulation の model と状態空間、undo log と snapshot のように、異なる概念を 1 つの単語にまとめないでください
  - 前回の修正と違う単語を選ぶ時は、前回の単語も全て置き換えてください
- 生成した file ではなく、生成元を変更してください
  - packages.md、machines.md、scenarios.md、simulates.md は直接編集せず、生成元を直してから `pnpm run skill` で作り直してください
  - 命令の file は、scripts/docs.ts が行の順番で根拠と対応させるので、命令の行の数と順番を変えないでください
  - scripts/docs.ts の `WORLDS` の title を変えた時は、`COVERS` の同じ名前も変更してください
- 「直しました」とだけ報告せず、元の単語、修正後の単語、場所を表に並べ、残した単語とその理由も報告してください
