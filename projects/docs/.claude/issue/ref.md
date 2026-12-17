# 手本の写真が git の index と公開物に入っている

`static/ref/` の 3 枚は git の index に stage されている。`static/.gitignore` には `denim1x*.jpg` の行があるが、stage 済みの file には効いておらず、`denim2x2500.jpg` はこの pattern に当たらない。`static/res/` は追跡されていない。

`pnpm build` のあと、`build/ref/` と `build/res/` に同じ file が出ていた。`static` の下にあるものは site と一緒に公開される。
