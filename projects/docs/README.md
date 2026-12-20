# docs

ai-ax.glre.dev に出す紹介 site の実装。Docusaurus 3 の上に、画面を 1 枚の紙として描く engine と、scroll に合わせて本文を刷っていく仕組みを載せた構成。この文書が扱う範囲は docs の中身のみで、library 本体の説明は対象外。

## 全体像

覚えておく言葉は「紙」「印刷」「顕微鏡」の 3 つ。

```
  docs/*.mdx        src/tag             src/press              src/paper
 +-----------+    +----------+  add   +----------+  job     +---------------+
 | text      | -> | Hero     | -----> | line     | -------> | stage         |
 | shot name |    | Part     |        | block    |  scroll  | sheet   micro |
 +-----------+    | Shot     |        | zoom     |  zoom    | light         |
                  +----------+        +----------+          | print   ink   |
                   HTML + CSS           [ 印刷 ]             +---------------+
                   だけで完成                                    [ 紙 ]
                                                                  |
  static/ref ---> bake/zoom, bake/score ---> static/res <---------+
                       [ 顕微鏡 ]                          同じ micro の式
```

「紙」は `src/paper`。繊維の凹凸、照明、ink、印刷を GPU で描く engine。「印刷」は `src/press`。本文のどこまでを刷り終えたかを scroll から決めて engine に伝える橋渡し。「顕微鏡」は pinch による拡大と `bake` の照合。紙の計算が本物の顕微鏡写真にどこまで近いかを点で確かめる道具。

## 構成

### directory

```
docs/
+- docs/                 page の本文 (MDX)
|  +- index.mdx          top
|  +- service/           service ごとの page
|  +- upgrade.mdx        容量の案内 (準備中の表示)
+- src/
|  +- tag/               MDX から使う部品と shot.json
|  +- theme/             Docusaurus の部品の差し替え
|  +- css/               見た目 (12 枚)
|  +- press/             印刷の進行、engine の起動、拡大
|  +- paper/             紙の engine
|  +- event/             drag と pinch を数値にする部品
+- bake/                 手元で走らせる script と build の入口
+- static/
|  +- shot/              画面の画像 (webp)
|  +- ref/               顕微鏡写真 (手本)
|  +- res/               engine が描いた再現と score.json
|  +- img/               icon
+- docusaurus.config.ts  site の設定、login の link 先、CSS の一覧
+- sidebars.ts           左 bar の項目
+- locales.ts            言語の一覧
+- i18n/                 翻訳の置き場 (訳す言語から順に作成)
+- wrangler.jsonc        配信の設定
```

`src/theme` で差し替えている部品は 7 つ。`Root.tsx` は engine の置き場（`.ax-stage`）と `press.boot` の呼び出し、拡大から戻る button の配置。`DocRoot/Layout` は左 bar と本文の枠。`DocItem/Layout` は本文の `article`（`.ax-page`）と、page が替わるたびの `press.reset`。`DocSidebar/Desktop` は左 bar の中身（名前、開閉の button、容量の表示、upgrade への link）。`NotFound/Content` は 404 の表示。`NavbarItem/LocaleDropdownNavbarItem` は言語を切り替える button と一覧。`MDXComponents.tsx` は tag の登録。

### page と遷移

```
 左 bar の項目 ----------> /  と  /service/<name>
 左 bar の下の button ---> /upgrade
 login の button -------> 外部の login 画面 (同じ tab)
 存在しない URL --------> 404 --「最初のページへ戻る」--> /
```

本文の入れ物は `.ax-window` という 1 つの scroll 領域（`src/tag/window.tsx`）。左 bar は幅 233 px の固定表示で、閉じると本文が全幅。左 bar の項目は `sidebars.ts`、login の link 先は `docusaurus.config.ts` の `LOGIN`、容量の文言は `src/tag/free.tsx`。page が替わるたびに `press.reset` が scroll を先頭へ戻し、印刷の線も 0 に戻す動き。

### 状態と属性

engine の状態は `html` の `data-paper` に出る仕組み。CSS と確認用の script が見るのはこの属性。

```
 (属性なし) --最初の操作--> 読み込み --準備完了--+--> data-paper="live"
  HTML + CSS のみ                               +--> data-paper="flat"
                             失敗 --------------+--> data-paper="none"
```

| 属性 | 付く場所 | 値 | 意味 |
| --- | --- | --- | --- |
| `data-paper` | `html` | `live` | HTML-in-Canvas が使える browser。本文ごと紙の上に描き直す状態 |
| `data-paper` | `html` | `flat` | 使えない browser。紙は背景、本文は通常の DOM のまま |
| `data-paper` | `html` | `none` | 読み込みか GPU の初期化に失敗。素の page のまま |
| `data-lost` | `html` | 文字列 | engine が止まった理由 |
| `data-print` | 印刷単位の要素 | `wait` `live` `done` | まだ白い、刷っている途中、刷り終えた |
| `data-zoom` | `html` | `in` | 拡大中 |
| `data-pinch` | `html` | `native` | browser 自身の拡大が掛かっている間。engine の拡大は止まる |
| `data-shut` | `.ax-bar` | `true` `false` | 左 bar の開閉 |

最初の操作として数えるのは `pointermove` `pointerdown` `keydown` `wheel` `touchstart` `scroll` の 6 種類（`src/press/const.ts` の `INPUTS`）。操作が一度もない訪問者には engine が始まらず、素の page のまま。

`live` への切り替えは、本文（`.ax-window`）を engine の canvas の中へ移す操作。scroll している要素を DOM の中で移すと browser が慣性 scroll を打ち切るため、scroll が 0.2 秒止まっていて指も離れているときにだけ行う（`paper/stage/rest.ts`）。scroll を続けている間は素の page のまま。engine が置く取り込み用の canvas は白地なので、`data-paper` が付くまでは `.ax-stage` を背景に乗算で重ね、切り替えの前後で地の色を変えない（`css/base.css`）。

## 使い方

### command

| command | 内容 |
| --- | --- |
| `pnpm start` | 開発用の server (英語のみ。`--locale <key>` でほかの言語) |
| `pnpm build` | 全 36 言語の `build/` への書き出し。切れた link があれば失敗 |
| `pnpm write-translations --locale <key>` | その言語の翻訳用 JSON を `i18n/<key>` に作成 |
| `pnpm serve` | `build/` の確認用 server |
| `pnpm typecheck` | 型の検査 (`tsc`) |
| `pnpm bake` | 画面の画像を `static/shot` へ変換 |
| `pnpm zoom` | 紙を 3 倍率で描き、顕微鏡写真と照合 (1 座標) |
| `pnpm score` | 同じ照合を 5 座標で実施 |

### 文言の差し替え

本文は `docs/` の MDX。使える tag は `src/tag` にある 6 つ。`Hero` は page 先頭の見出しと導入。`Login` は login の button と容量の注記。`Part` は文章と画像 1 枚の組。`Shot` は画像だけを置く tag で、first view に入る 1 枚には `isLead` を付けて先読みの優先度を上げる使い方。`Cols` と `Item` は段組み。

```mdx
<Hero>

# 見出し

導入の文章

<Login label="ログインしてはじめる" />

</Hero>

<Part shot="sample" label="見出しの上の札" alt="画像の説明">

## 節の見出し

節の文章

</Part>
```

`Hero`、`Part` の文章部分、`Cols` はそれぞれが 1 つの印刷単位。印刷単位とは、engine が 1 回の印刷として上から下へ刷る範囲のこと。

### 画像の差し替え

画像は 1 枚の file と座標の組で指定。定義の場所は `src/tag/shot.json`。

```json
{
        "sample": { "src": "sample.webp", "width": 1280, "height": 800, "parts": [[233, 0, 1047, 151], [233, 151, 1047, 139], [233, 290, 1047, 510]] }
}
```

`src` は `static/shot` の中の file 名で、webp でも jpg でも可。`width` と `height` は画像の pixel 数。`parts` は画像の pixel 座標で書いた `[x, y, 幅, 高さ]` の並び。

```
 0        233                          1280
 +---------+----------------------------+  0
 |         | parts[0]                   |
 |         +----------------------------+  151
 |  base   | parts[1]                   |
 |         +----------------------------+  290
 |         | parts[2]                   |
 |         |                            |
 +---------+----------------------------+  800

 印刷の順番: base -> parts[0] -> parts[1] -> parts[2]
```

`parts` のどれにも入らない部分が base。base が最初に刷られ、続いて `parts` が並べた順に 1 つずつ刷られる流れ。画像の枠の高さを「`parts` の数 + 1」で等分し、印刷の線が i 番目の区間を通る間に i 番目を刷る割り当て。部品を増やす場合は `parts` に矩形を足すだけ。矩形どうしの重なりは不可、隣り合わせは可。

`pnpm bake` は、`ai-ax` と同じ階層に並ぶ各 service の `public` にある png（`<name>.png` と `<name>2.png`）を、劣化のない webp に変換して `static/shot` に置く script。あわせて og:image 用の png を 1 枚 copy。自作の画像に替える場合は、file を `static/shot` に置き、`shot.json` の `src` と寸法と座標を書き換える手順。

### 言語

対応する言語は 36。一覧は `locales.ts` の `LIST` で、1 行が key、切り替えの一覧に出す名前、英語での名前の組。既定の言語は同じ file の `DEFAULT`（`en`）。

```
 en (既定) ------> /           /service/<name>
 それ以外 -------> /<key>/     /<key>/service/<name>     例: /ja/  /zh-Hans/  /es-419/
```

key は BCP 47 の tag。URL の先頭、`html` の `lang`、`hreflang`、翻訳の置き場 `i18n/<key>` のすべてに同じ文字列を使う決まり。文字の向きと暦は Docusaurus が key から決めるため、`locales.ts` に書くのは名前だけ。36 言語はすべて左から右に書く言語で、`rtl` の指定が要る言語はなし。暦は `th` だけ仏暦、ほかは西暦（日付を出す部品を置いた場合にだけ効く値）。

| key | 一覧に出る名前 | 言語 |
| --- | --- | --- |
| `am` | አማርኛ | Amharic |
| `bn` | বাংলা | Bangla |
| `bho` | भोजपुरी | Bhojpuri |
| `zh-Hans` | 中文（简体） | Chinese (Simplified) |
| `zh-Hant` | 中文（繁體） | Chinese (Traditional) |
| `da` | dansk | Danish |
| `nl` | Nederlands | Dutch |
| `en` | English (United States) | English (United States) |
| `fil` | Filipino | Filipino |
| `fi` | suomi | Finnish |
| `fr` | français (France) | French (France) |
| `de` | Deutsch (Deutschland) | German (Germany) |
| `gu` | ગુજરાતી | Gujarati |
| `ha` | Hausa | Hausa |
| `hi` | हिन्दी (भारत) | Hindi (India) |
| `id` | Indonesia (Indonesia) | Indonesian (Indonesia) |
| `it` | italiano (Italia) | Italian (Italy) |
| `ja` | 日本語 (日本) | Japanese (Japan) |
| `kn` | ಕನ್ನಡ | Kannada |
| `ko` | 한국어(대한민국) | Korean (South Korea) |
| `ml` | മലയാളം | Malayalam |
| `mr` | मराठी | Marathi |
| `nb` | norsk bokmål | Norwegian Bokmål |
| `pt-BR` | português (Brasil) | Portuguese (Brazil) |
| `ru` | русский | Russian |
| `es-419` | español (Latinoamérica) | Spanish (Latin America) |
| `es` | español (España) | Spanish (Spain) |
| `sw` | Kiswahili | Swahili |
| `sv` | svenska | Swedish |
| `ta` | தமிழ் | Tamil |
| `te` | తెలుగు | Telugu |
| `th` | ไทย | Thai |
| `tr` | Türkçe | Turkish |
| `uk` | українська | Ukrainian |
| `vi` | Tiếng Việt | Vietnamese |
| `yo` | Èdè Yorùbá | Yoruba |

地域の付いた名前のうち、言語に 1 種類しかないものは key を言語だけにした形（`en`、`fr`、`de`、`hi`、`id`、`it`、`ja`、`ko`）。スペイン語は `es`（スペイン）と `es-419`（中南米）、中国語は `zh-Hans`（簡体字）と `zh-Hant`（繁体字）の 2 つずつ。

翻訳の置き場は言語ごとの `i18n/<key>`。原文は既定の言語である英語で、`docs/` の MDX と、src の部品が `Translate` に渡す既定の文言がそれに当たる。日本語もほかの 34 言語と同じ扱いで、`i18n/ja` に置く訳。

```
i18n/<key>/
+- code.json                              src の部品の文言 (ax. で始まる 12 個) と theme の文言
+- docusaurus-theme-classic/
|  +- navbar.json                         header の login の文言
+- docusaurus-plugin-content-docs/
   +- current.json                        左 bar の項目名 (service の名前なので訳は不要)
   +- current/                            docs/ と同じ path に置く MDX の訳
      +- index.mdx
      +- upgrade.mdx
      +- service/<name>.mdx
```

`pnpm write-translations --locale <key>` が JSON 3 枚を作り、`message` を訳す流れ。MDX は `docs/` から同じ path へ copy して訳す。MDX で訳すのは frontmatter の `title` と `description`、本文、tag の `label` と `alt` と `title`。`shot` の名前と link の path（`/service/planner` など）はそのまま。link の先頭の `/<key>` は Docusaurus が付ける。

`code.json` に並ぶ theme の文言のうち、この site の画面に出るのは読み上げ用の label 7 個だけ（`theme.common.skipToMainContent`、`theme.common.headingLinkTitle`、`theme.NavBar.navAriaLabel`、`theme.docs.sidebar.navAriaLabel`、`theme.docs.sidebar.toggleSidebarButtonAriaLabel`、`theme.navbar.mobileLanguageDropdown.label`、`theme.IconExternalLink.ariaLabel`）。Docusaurus が訳を持つ言語では何も置かなくても訳され、持たない 13 言語（`am`、`bho`、`fi`、`gu`、`ha`、`kn`、`ml`、`mr`、`sw`、`ta`、`te`、`th`、`yo`）では英語になるため、訳すのはこの 7 個で足りる。

訳のない file は英語の内容で出力。`i18n/<key>` がない言語は全 page が英語のままで、`lang` だけが key になる。JSON を作ったまま訳さずに置くと、あとで英語の文言を変えてもその言語には古い文言が残るため、作るのは訳す時点。

確認は `pnpm start --locale <key>`（その言語だけの開発 server、URL は `/<key>/`）。開発 server が持つのは 1 言語だけで、切り替えの一覧からほかの言語を選ぶと 404 になるのが Docusaurus の仕様。切り替えを通しで試す場合は `pnpm build` のあとの `pnpm serve`。`pnpm build --locale <key>` は 1 言語だけを `build/` の直下に出す Docusaurus の仕様で、URL に `/<key>/` が付かない出力。

切り替えの部品は header の icon 1 つ。押すと 36 言語の一覧が開き、選ぶと同じ page の別の言語へ移動。中身は `src/theme/NavbarItem/LocaleDropdownNavbarItem` と `src/css/lang.css` の 2 file で、設定は Docusaurus 標準の `localeDropdown`。開閉は browser の Popover API に任せ、script なし。見た目は仮で、各 service と共通の design が決まった時点で差し替える前提。

### 印刷の進み方

印刷の線とは、ここまで刷り終えたという高さのこと。線の位置は scroll から決まり、gsap で滑らかに進む値。

```
   +----------------------+  <- scrollTop
   |  刷り終えた部分        |
   |                      |     画面の高さ x 0.72
   |======= 印刷の線 ======|  <- ここまで
   |  まだ白い部分          |
   +----------------------+
```

線の目標は `scrollTop + 画面の高さ x (0.72 + 0.28 x lift)`。`lift` は page の先頭か末尾から画面半分以内で 0 から 1 に上がる値で、先頭と末尾では線が画面の下端まで届く計算。線が戻ることはなく、進む向きのみ。進む速さは 1 秒に 760 px、1 回の移動は 0.25 秒から 1.5 秒の範囲（`src/press/const.ts`）。

印刷単位ごとの進み具合は「(線 - 単位の上端) / 単位の高さ」。0 以下なら `wait`、途中なら `live`、1 以上で `done`。engine の準備ができた瞬間は、上端が画面の下端より上にある単位をすべて `done` とし、それより下だけを `wait` に置く扱い。`wait` の要素は `opacity: 0`。動きを減らす設定（`prefers-reduced-motion: reduce`）の訪問者には全単位を即 `done`。Tab で focus が入った単位は、その下端まで線を進めて必ず刷る動作。

役割の分担は file ごとに 1 つ。`index.ts` は最初の操作を待つ入口。`core.ts` は全体の組み立て。`engine.ts` は engine の読み込みと `data-paper` の更新。`front.ts` は印刷の線。`block.ts` は印刷単位 1 つの状態。`watch.ts` は scroll、大きさの変化、focus の監視。`zoom.ts` は拡大。`guard.ts` は browser 自身の拡大と engine の拡大の切り分け。

### 紙の engine

`src/paper` は `createPaper({ root })` を入口にした engine。three の WebGPU renderer で描き、WebGPU がない環境では同じ code が WebGL2 で動作。

```
 micro    位置と細かさから、繊維と膜の高さと詰まり具合を返す式
   |      1 texel を 2x2 の標本で畳む
 sheet    紙 1 枚ぶん (2048 texel 四方) を texture 2 枚に焼く
   |
 light    紙の地の色、照明の傾き、濡れた ink の照り返し
   |          +-- print   page を取り込み、head の位置まで網点と CMYK で刷る
   |<---------+
   |          +-- ink     drag の線を置き、紙の吸い込みに沿ってにじませる
 stage    全部を 1 pass で画面へ。回るのは変化がある間だけ
```

| directory | 役割 |
| --- | --- |
| `stage` | renderer、描画の loop、合成、拡大の座標変換、GPU を失ったときの後始末 |
| `sheet` | micro の結果を texture に焼く処理。最初の 1 巡が終わった時点で `ready` |
| `micro` | 繊維、膜、表面のしわを乱数から作る式。texture なし |
| `light` | 紙の色と照明。拡大中は micro を別の texture（`fine.ts`）に描き、画面はそれを読むだけ |
| `print` | 本文の取り込み、印刷 job の管理、head の動き、網点、CMYK のずれ |
| `ink` | pen の入力と、ink が紙に広がる計算 |

寸法はすべて実物の長さから決めた値。

| 定数 | 値 | 意味 |
| --- | --- | --- |
| `MICRON` | 264.6 | CSS の 1 px に当たる長さ (µm) |
| `RATIO` | 2 | 描画に使う device pixel ratio の上限 |
| `TEXEL` | 132.3 | 紙の texture 1 texel の長さ (µm) |
| `TILE` | 2048 | 紙 1 枚の texel 数。約 271 mm 四方で繰り返し |
| `JOBS` | 12 | 同時に扱える印刷 job の数 |
| `SWATH` | 12700 | head が 1 往復で刷る帯の高さ (µm)。画面では 48 px |
| `RULING` | 423 | 網点の周期 (µm) |
| `SLIP` | 100 | 色の jet が黒からずれて着弾する距離 (µm) |
| `DRY` | 1.5 | 刷った ink が乾くまでの時間 (秒) |

照明は page の縦方向に 1000 mm おき、紙から 50 mm の高さという設定（`light/const.ts`）。scroll すると最寄りの照明との位置が変わり、紙の凹凸の影の向きが変化。紙の色 `PAPER` は `[251, 250, 247]` で、CSS の `--ax-paper: #fbfaf7` と同じ値にそろえる必要あり。

`live` と `flat` の違いは本文の扱い。`live` では `.ax-window` を engine の canvas の中へ移し、browser に描かせた結果を texture として取り込んで、紙の上の ink として描き直す方式。link の click と文字の選択はそのまま有効。`flat` では紙の canvas が背景に回り、本文は DOM のまま、印刷は CSS の `clip-path` で表現（`print/clip.ts`）。`live` 以外の状態では `.ax-window` に `mix-blend-mode: multiply` が掛かり、画像の白が紙の色に沈む見え方。HTML-in-Canvas の有無の判定は `print/probe.ts`。

印刷は ink jet の head をまねた動き。帯 1 本ごとに左右を折り返し、黒は K に C、M、Y の下色を重ねて刷る構成。色の jet は黒から 100 µm ずれて着弾し、head の後ろで文字が黄、赤、黒の順に現れる見え方。色の基準は `print/const.ts`、黒は `#1f1f21`。

ink は画面のどこでも drag で引ける線。入力は window に受け身で付けてあり、scroll と文字の選択を妨げない作り。

### 拡大

`live` のときだけ、pinch で紙を最大 2700 倍まで拡大可能。入力は trackpad の pinch（ctrl + wheel）、touch の指 2 本、Safari の gesture の 3 経路で、`src/event/pinch.ts` が 1 つの倍率にまとめる役。`src/press/zoom.ts` がその倍率を `paper.zoom(scale, x, y)` に渡し、指の下の点を動かさずに拡大。

```
 pinch --> paper.zoom --> 倍率 > 1 --> html[data-zoom="in"]
                                        左 bar と header を非表示
                                        drag、wheel、矢印 key は視点の移動 (paper.pan)
                                        視点が端に近づくと engine が page を scroll
                                        本文の link と button は tap で動作

 戻り方: pinch を戻す / Escape / 「もとの大きさに戻す」 / engine の外から起きた scroll
```

入力は `.ax-stage` で受ける。`.ax-window` は canvas の中に移っていて、そこに付けた listener には取り消せない wheel しか届かないため。「もとの大きさに戻す」の button も `.ax-stage` の中に置き、その上の pinch も engine の拡大になる。`guard.ts` の規則は 3 つ。本文の上では browser 自身の拡大を止め、engine の拡大だけにする。左 bar と header の button の上は browser 自身の拡大のまま。browser 自身の拡大が少しでも掛かっている間（`data-pinch`）は engine は何もせず、拡大も縮小も画面の移動も browser に任せる（その間だけ `.ax-window` の `overscroll-behavior` を外す）。指 2 本をそろえて動かすと視点も動き、指を離すと 0.6 秒だけ滑る。

拡大した視点は、最初に映っていた画面の外へも進む。画面 1 枚ぶんの取り込みの中で、視点が上下の端から 1/4 以内に入ると、engine が page を scroll して取り込みを視点の下へ動かす（`stage/lens.ts` の `lead`、`stage/index.ts` の `follow`）。視点は紙の上で動かないので絵は連続し、取り込みは端に近づいたときの 1 回だけ。pinch で縮小して視点が取り込みの外へ出るときも同じ動きで、指の下の点を保つ。照明の傾きは視点の中心で決める。Escape と「もとの大きさに戻す」は page を scroll させず、いまの取り込みの 100% に戻る。拡大中は、視点に重なる印刷単位をその下端まで刷り切る（`press/block.ts` の `getReach`）。本文は 100% の配置のままなので、拡大中の tap は視点の座標から本文の座標へ直し、そこにある link か button を押す（`press/zoom.ts` の `tap`）。

拡大中の紙は 2 段で描く。micro の重い計算は `light/fine.ts` が画面と同じ大きさの texture に描き、画面の pass はそれを読んで ink と印刷を重ねるだけ。視点が動いている間はこの texture を 1/K の解像度で描き、止まって 0.12 秒後に等倍で 1 回だけ描き直す。K は起動後に GPU の速さを 1 回測り、画面の画素数から決める値（1 から 4、`light/const.ts` の `SPARE` と `COARSE`）。視点が動かない frame では micro を計算し直さない。拡大用の shader は、紙に切り替わったあと scroll が止まっているときに組み立てる。`flat` では拡大を付けず、browser 自身の pinch のまま。

拡大中の印字と ink の縁は、同じ texture に入れた繊維の向きと高さで決める。ink は繊維に沿って最大 60 µm（pen は 200 µm）進み、縁は画面の 1 pixel の鋭さで切る。網点は点として見える倍率になってから点で描く。100% の描画はこの処理を通らず、変更前と同じ絵。

### 顕微鏡写真との照合

`static/ref` の 3 枚が手本。倍率は 100、1000、2500 で、512 px に縮めたときの 1 px は 2.48 µm、0.248 µm、0.099 µm。`bake` は micro の式を headless の browser で描き、顕微鏡らしい陰影を付けた画像を `static/res` に同じ名前で保存。この陰影は `bake` 専用の後処理で、site の拡大表示とは別の描画。

`pnpm zoom` は紙の座標 1 か所（既定は 1024,1024、`--at=x,y` で変更）を 3 倍率で描く command。`pnpm score` は 5 か所を回る command。どちらも結果を `static/res/score.json` に記録。`zoom` の欄は点と性質ごとの値と hash の数、`report` の欄は基準（`yard`）、写真どうしの点（`self`）、倍率違いの点（`cross`）、わざと壊した画像の点（`wrong`）、再現の点（`made`）。

採点は 39 の性質を 6 つの群（明暗、大きさ、凹凸、傾き、流れ、線）に分け、手本からの外れ具合を群ごとにまとめて 0 から 100 の点にする方式（`bake/trait` と `bake/judge`）。

| | x100 | x1000 | x2500 |
| --- | --- | --- | --- |
| 再現 (`made`) | 24.1 | 39.1 | 22.5 |
| 写真どうし (`self`) | 97.8 | 91.7 | 88.4 |

上の値は 2026-12-17 の計測。micro の負荷は 1 回の計算あたりの hash の数で数え、通常の page が使う細かさ（1 pixel 66 µm）で 56、1 pixel 2.5 µm で 84、0.1 µm で 108。

実行の前提は 2 つ。headless の Chromium（Playwright）の場所が `bake/lab/index.ts` に絶対 path で書いてあること。port 4611 が空いていること。

### 配信

`pnpm build` の出力先は `build/`。英語が直下、ほかの 35 言語が `build/<key>/`。Docusaurus は言語ごとに site 全体を組み直し、`static` も言語ごとに複製するため、出力は 146 MB、2412 file（2026-12-19 の計測）。build の時間は 1 言語だけで約 5 秒、36 言語で約 1 分から 1 分 40 秒。

1 つの process で言語を続けて build すると、1 言語につき約 100 MB ずつ memory が積み上がり、36 言語で約 4.2 GB。そのため `bake/build.ts` が言語を 12 個ずつ 3 組に分け、組ごとに `docusaurus build` を別の process で実行。`pnpm build` に付けた引数（`--out-dir` など）は各組にそのまま渡り、`--locale` を付けた場合は分けずに 1 回だけの実行。

`wrangler.jsonc` は、その `build/` を `ai-ax-docs` という名前の静的 asset として配る設定。配信用の command は `package.json` に未登録。

font は Inter と Noto Sans JP。stylesheet の読み込みは page の load のあと。画像は first view の 1 枚だけ先読み、残りは遅延読み込み。

## 用語

| 用語 | 意味 |
| --- | --- |
| HTML-in-Canvas | canvas の中に DOM を描き込める browser の実験的な機能 |
| lod | 画面の 1 pixel が紙の何 µm に当たるかという細かさ |
| hash | 乱数を 1 つ作る計算。micro の負荷を数える単位 |
| 畳む (fold) | 細かい計算を 1 texel ぶんに平均して texture に焼くこと |
| 網点 | 濃淡を点の大きさで表す印刷の方式 |
| 下色 | 黒の下に重ねて刷る C、M、Y の ink |
| 印刷単位 | engine が 1 回の印刷として上から下へ刷る範囲 |
| 印刷の線 | ここまで刷り終えたという page 上の高さ |

## 現状と未確認の事項

再現と顕微鏡写真の一致は未達。点は上の表のとおりで、見た印象も写真とは別物。100 倍は押し固めた felt に対して藁を並べたような絵、1000 倍と 2500 倍は fibril の絡まりに対して帯状の線が黒の上を這う絵。

拡大した文字の形は page の取り込み（132 µm 単位）から作るため、文字の輪郭そのものは取り込みの解像度まで。縁の毛羽立ちは繊維から決まる。黒の周りの C、M、Y のずれは拡大してもぼけたまま。1000 倍を超えると紙の陰影に階段状の乱れが出る（micro の式の側の性質）。

英語以外の 35 言語の訳は `i18n/` にあり、どの言語も母語話者による確認は未実施。font は Inter と Noto Sans JP のままで、ほかの文字は端末の font で表示。中国語の漢字が日本の字形になる点を含め、font の言語ごとの切り替えは未実装。

確認に使ったのは GPU を software で代用する headless の browser のみ。実機の GPU での速さと発熱、実機の touch、Safari、WebGL2 の経路、`pnpm typecheck` の結果は未確認。`static/ref` の顕微鏡写真は build に含まれて公開される配置。
