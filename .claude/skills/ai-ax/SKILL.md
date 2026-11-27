---
name: ai-ax
description: ai-ax の package の木、compiler が executer に渡す bytecode、DST の状態空間・不変条件・実行結果を、コードから生成した references で確かめる。ai-ax を読む・変える・review する前に使う。
---

# ai-ax

references はコードを import して作る。直接は編集しない。コードを変えたら作り直す。

```text
packages/**/src ─┐
projects/test    ─┼─▶ scripts/docs.ts ─▶ ai-ax/chore ─▶ references/*.md
                  ┘
```

| 知りたいこと | 読む file | 元になるコード |
|---|---|---|
| package の親子、行数、分岐の数、外部の package、木の規則から外れた import | references/packages.md | `packages/` の directory と import 文 |
| 各 virtual machine の命令と、compile 済みの program 全て | references/machines.md | 各 package の `OPS` と `listing()` |
| DST が検査する不変条件、seed と状態空間の対応、step の中身 | references/simulates.md | `test().listing()`、`space`、`next` |
| 手書きと seed の scenario で、step ごとに store と node に起きたこと | references/scenarios.md | `projects/test` の実行 |

## 入口

| 用途 | command |
|---|---|
| references を作り直す | `pnpm skill` |
| 手書きの scenario を実行する | `pnpm chore projects/test/hand/smoke.ts` |
| seed の範囲を実行する | `pnpm chore seed projects/test/sim.ts 0-99 30` |
| 1 つの seed の step を追う | `TRACE=1 pnpm chore one projects/test/sim.ts 43 30` |

`ai-ax/chore` (`packages/procedural/chore`) は入力を受けて描くだけで、他の package を import しない。どのコードを何の頁にするかは `scripts/docs.ts` に宣言する。
