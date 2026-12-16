# ai-ax.glre.dev

6 つの道具をまとめた入口の website。Docusaurus の docs を土台にし、内容は MDX で持つ。

| 場所 | 役割 |
| --- | --- |
| docs/index.mdx | 入口の page。login への導線 |
| docs/service/ | 道具ごとの page。file を足すと sidebar と入口の一覧に出る |
| docs/how.mdx | しくみ |
| src/tag/ | MDX から使う tag (Scene、Lead、Replay、Say、Reply、Doors、Start、Go) と、page 全体を紙に載せる Paper |
| src/paper/ | 紙。繊維を降らせて積もらせる shader、光、HTML-in-Canvas で取り込んだ内容を紙に吸わせる shader |
| bake/ | 画面の 2 枚組を用意する script と、紙の顕微鏡像を作って採点する script |
| src/css/ | 色と字と部品の style |

画面は `bake/pair/` に `名前.full.png` (全部ある) と `名前.part.png` (一部を欠いた) の 2 枚で置く。`pnpm pair` は元の画面を取り込み、欠いた側が無ければ案を作る。差し替えたら `pnpm bake` で static に写す。

login の行き先は docusaurus.config.ts の customFields.login にある。

手本の顕微鏡写真 3 枚は `static/ref/` にある。`pnpm zoom` は紙の模型から同じ 3 倍率の像を作り、手本と同じ名前で `static/res/` に置く。採点表 `score.json` も同じ場所に出る。場所は `pnpm zoom --at=412,318` のように紙の上の座標で渡し、同じ座標からは同じ画像が出る。採点は手本の写真から読み取った性質 (穴の割合と幅、帯の太さ、向きの揃い、凹凸の量、筋、糸や縁、明暗の偏り) を持つかどうかで決め、手本の写真自身にも同じ採点をかけて上限を示す。`pnpm score` は決めた 5 か所で採点して場所による点の幅を出す。`pnpm fit` は点が上がる向きに `src/paper/micro.json` を動かす。`pnpm light` は模型から光の当たり方の表 `src/paper/light.json` を作る。手本の写真から測った穴の幅などは `src/paper/matter.json` に入り、インクの進む速さの式に使う。

ref: https://paperproject.org/semgallery/semgallery2a.html