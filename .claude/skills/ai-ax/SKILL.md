---
name: ai-ax
description: ai-ax の package tree、compiler が executor に渡す bytecode、DST の状態空間・不変条件・実行結果を、コードから生成した references で確かめる。ai-ax を読む・変える・review する前に使う。
---

# ai-ax

references は、人が管理する命令の 4 file と、コードを import して作る 4 file が一対一に対応する。作る file は直接は編集しない。コードか命令を変えたら作り直す。

| 軸 | 命令の file (人が管理する) | 作る file (コードから生成する) |
|---|---|---|
| 生存性の定性化 (コードの分け方) | references/guidelines.md | references/packages.md |
| 生存性の定量化 (コードの量) | references/reductions.md | references/machines.md |
| 安全性の定量化 (費用の回数と検証の量) | references/allocations.md | references/scenarios.md |
| 安全性の定性化 (起きてはならないことの規則) | references/coverages.md | references/simulates.md |

references/claudinglish.md は、ai-ax の中の日本語を定期的に修正するための命令で、人が管理する。対になる生成 file は無い。

作る file の先頭の表は、命令 1 行ごとにコードから取った根拠を 1 つ並べ、根拠の無い命令を「判定なし」と出す。対応は `scripts/docs.ts` の `GATES` (違反の文)、`sized` (数)、`spent` (動かした結果の数)、`COVERS` (規則) に宣言する。

```text
packages/**/src + projects/test ─▶ scripts/docs.ts ─▶ ai-ax/chore ─▶ references/*.md
```

| 知りたいこと | 読む file | 元になるコード |
|---|---|---|
| package の親子、言語、行数、外部の package、規則の違反 | references/packages.md | `packages/` の directory と import 文、Cargo.toml |
| 各 virtual machine の命令と、compile 済みの program 全て | references/machines.md | 各 package の `OPS` と `listing()` |
| DST の規則、使い方と障害の種類 | references/simulates.md | database の状態空間は `packages/procedural/chore/packages/procedural/lite`、service の状態空間は `ai-ax/test` の `RULES`、ai-ax 自身の状態空間は `projects/test` の各 file の `world` |
| seed ごとの database の状態空間の trace | references/scenarios.md | `pnpm run dst` と同じ program の実行 |

prepare.tsx を持たないので statements.md は無い。

## entry point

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
| ai-ax 自身の状態空間を 1 つ探索する (door、line、seat、table、every、cast、large、type、shape、pair、drag、drive、inbox、site、talk) | `pnpm run dst:door` |
| database の操作ごとの時間を測る | `pnpm run bench` |
| 上の全てを順に実行する | `pnpm run all` |

`ai-ax/chore` (`packages/procedural/chore`) は入力を受けて描くだけで、他の package を import しない。どのコードを何の頁にするかは `scripts/docs.ts` に宣言する。
