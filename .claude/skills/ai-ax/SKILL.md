---
name: ai-ax
description: ai-ax の package の木、compiler が executor に渡す bytecode、DST の世界・状態空間・不変条件・実行結果を、コードから生成した references で確かめる。ai-ax を読む・変える・review する前に使う。
---

# ai-ax

references はコードを import して作る。直接は編集しない。コードを変えたら作り直す。

```text
packages/**/src + projects/test ─▶ scripts/docs.ts ─▶ ai-ax/chore ─▶ references/*.md
```

| 知りたいこと | 読む file | 元になるコード |
|---|---|---|
| package の親子、言語、行数、外部の package、規則の違反 | references/packages.md | `packages/` の directory と import 文、Cargo.toml |
| 各 virtual machine の命令と、compile 済みの program 全て | references/machines.md | 各 package の `OPS` と `listing()` |
| DST の規則、使い方と障害の種類 | references/simulates.md | database の世界は `packages/procedural/chore/packages/procedural/lite`、service の世界は `ai-ax/test` の `RULES`、ai-ax 自身の世界は `projects/test` の各 file の `world` |
| seed ごとに database の世界で起きたこと | references/scenarios.md | `pnpm run dst` と同じ program の実行 |

prepare.tsx を持たないので statements.md は無い。

## 入口

| 用途 | command |
|---|---|
| references を作り直す | `pnpm run skill` |
| package.json、tsconfig.json、Cargo.toml を作り直し、規則の違反を error にする | `pnpm run pkg` |
| Rust から wasm を作り直す | `pnpm run wasm` |
| Rust を静的に検査する | `pnpm run lint` |
| database の DST を全種類で実行する | `pnpm run dst` |
| demo の seed を実行する | `pnpm run dst:demo` |
| 1 つの seed の step を追う | `TRACE=1 pnpm run chore seed projects/demo/test/a.ts 43-43 40` |
| 手書きの scenario を全て実行する | `pnpm run dst:hand` |
| 手書きの scenario を 1 つ実行する | `pnpm run chore projects/test/hand/redial.ts` |
| ai-ax 自身の世界を 1 つ実行する (door、line、seat、table、every、cast、large、type、shape、pair、drag、drive、inbox、site、talk) | `pnpm run dst:door` |
| database の操作ごとの時間を測る | `pnpm run bench` |
| 上の全てを順に実行する | `pnpm run all` |

`ai-ax/chore` (`packages/procedural/chore`) は入力を受けて描くだけで、他の package を import しない。どのコードを何の頁にするかは `scripts/docs.ts` に宣言する。
