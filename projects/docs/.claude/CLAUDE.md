# 紙の再現の観測

この folder は観測した事実だけを持つ。`issue/` の 1 枚は変更 1 つに当たり、互いに重ならない。

## 地図

```
 static/ref/*.jpg                         static/res/*.png
        |                                        ^
        v                                        |
  bake/trait.ts  ---->  score.json  <----  bake/zoom.ts  <----  micro.json
     [ruler]                               [pore] [band]          [fit]
                                           [rough] [skew]
                                           [spread]
                                                 |
                                                 |  light.json  [link]
                                                 v
 bake/pair/*.part.png  -----[pair]----->  src/paper (screen)

 static/  ------------------[ref]------>  build/ (public)
```

角括弧は `issue/` の file 名で、その観測が現れる場所に置いた。上の段は手元で走らせる計算、`src/paper` は訪問者が見る画面、最下段は公開物である。

## ことば

手本は `static/ref/` の顕微鏡写真 3 枚（×100、×1000、×2500）を指す。再現は `static/res/` に同じ名前で出る画像で、模型が描く。模型は `bake/zoom.ts` にあり、繊維を積んで顕微鏡での見え方を計算する。画面の紙を描く shader とは別の code である。

物差しは `bake/trait.ts` にある採点の計算を指す。画像 1 枚を 9 つの区画に分け、区画ごとに 12 の性質を数にし、手本の区画の平均と揺れから外れた分だけ点を引く。この平均と揺れの組を基準と呼ぶ。12 の性質は、穴の面積の割合 `dark`、穴の幅 `slit`、帯の太さ `wide`、隣どうしの向きの揃い `flow`、束としての向きの揃い `long`、凹凸の量を細かさ 4 段に分けた `tiny` `small` `mid` `large`、等間隔の筋 `beat`、細く明るい糸や縁 `edge`、明暗の偏り `skew` である。

座標は紙 1 枚（2048 px 四方）の上の位置を指す。同じ座標からは同じ画像と同じ点が出た。

## 観測の手段

`pnpm zoom` は紙の中央（座標 1024,1024）を 3 倍率で描いて採点し、約 30 秒で終わる。`pnpm zoom --at=412,318` のように座標を渡すと、その位置に替わる。`pnpm score` は 5 つの座標を回り、約 2 分半かかる。どちらも画像を `static/res/` に、点を `static/res/score.json` に書く。`pnpm light` は模型の明暗と画面の紙の凹凸を突き合わせ、`src/paper/light.json` を書き直す。`pnpm build` は通っている。

`bake/` の script は tsx が CommonJS として走らせ、top-level の await は通らなかった。prettier を掛けると配列は 1 行に畳まれる。

画面は Playwright で見ている。この環境の browser は GPU を持たず software で描くので、ここで出る速さは実機の値にならない。HTML-in-Canvas のない browser での表示は、page を開く前に `HTMLCanvasElement.prototype.requestPaint` を消すと同じ browser で見られる。最後に見たとき、1280×800 と 390×780 の画面は、HTML-in-Canvas のある場合もない場合も console に error を出さなかった。device pixel ratio 2 では canvas が 2560×1600 になり、文字は滲まずに出た。

## まだ見ていないもの

実機の GPU での滑らかさと発熱、実機の指で触れたときのインク、scroll している最中の現れ方は観測していない。画面は静止画でしか見ておらず、速さは software の描画でしか測っていない。

## issue の一覧

| file | 観測 |
| --- | --- |
| `issue/ruler.md` | 物差しが倍率の違う写真に最大 76 点を付ける |
| `issue/spread.md` | ×2500 の点が座標によって 43 から 66 まで動く |
| `issue/pore.md` | 穴の割合と幅が手本とずれている |
| `issue/band.md` | ×1000 で帯の太さが手本とずれている |
| `issue/rough.md` | 凹凸の量が手本と合わない |
| `issue/skew.md` | ×100 で明暗の偏りが手本と合わない |
| `issue/fit.md` | 当てはめがいまの物差しで一度も終わっていない |
| `issue/link.md` | 点が付いているのは模型の画像で、画面の紙ではない |
| `issue/pair.md` | 切り替え用の画像の片方が仮のものである |
| `issue/ref.md` | 手本の写真が git の index と公開物に入っている |
