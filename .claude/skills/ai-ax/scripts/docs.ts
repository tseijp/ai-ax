import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { OPS as CORE } from '@ai-ax/core-compiler'
import { commands, fence, machine, measure, page, structure, table } from 'ai-ax/chore'
import * as db from 'ai-ax/server/db'
import * as r2 from 'ai-ax/server/r2'
import * as ui from 'ai-ax/server/ui'
import { test } from 'ai-ax/test'
import { world as TALK } from '../../../../projects/test/ai/talk.ts'
import { world as VALUES } from '../../../../projects/test/db/cast.ts'
import { world as LARGE } from '../../../../projects/test/db/large.ts'
import { world as TABLE } from '../../../../projects/test/db/utils/desk.ts'
import { world as TYPING } from '../../../../projects/test/db/type.ts'
import { world as DOOR } from '../../../../projects/test/door.ts'
import { world as LINE } from '../../../../projects/test/line.ts'
import { world as SHELF } from '../../../../projects/test/r2/drive.ts'
import { world as INBOX } from '../../../../projects/test/r2/inbox.ts'
import { world as SITE } from '../../../../projects/test/r2/site.ts'
import { world as SEATS } from '../../../../projects/test/seat.ts'
import { world as SHAPES } from '../../../../projects/test/ui/utils/page.ts'
import { world as PAIRS } from '../../../../projects/test/ui/pair.ts'

const HERE = dirname(fileURLToPath(import.meta.url))

const ROOT = resolve(HERE, '../../../..')

const OUT = resolve(HERE, '../references')

const SEEDS = [0, 5, 10, 15, 16]

const TURNS = 3

const FEW = 160

const MOST = 60

const WORLDS: [title: string, world: ReturnType<typeof test>][] = [['service の状態空間', test()], ['endpoint', DOOR], ['reconnect', LINE], ['列と field の undo', SEATS], ['表の操作', TABLE], ['値の書き込み', VALUES], ['大きい database', LARGE], ['文字の入力', TYPING], ['layout の操作', SHAPES], ['2 人の layout の undo', PAIRS], ['file 一覧の操作', SHELF], ['公開 form の回答', INBOX], ['公開した page', SITE], ['chat の操作', TALK]]

const numbers = Object.keys(db).filter((key) => typeof (db as any)[key] === 'number')

const dst = (...args: string[]) => execFileSync('cargo', ['run', '-q', '--release', '-p', 'ai-ax-chore-lite', '--bin', 'dst', '--', ...args], { cwd: ROOT, encoding: 'utf8' })

const { axes, uses, events } = JSON.parse(dst('docs'))

const played = (seed: number) => {
        const [head, ...lines] = dst(String(seed), String(seed + 1), String(TURNS))
                .trimEnd()
                .split('\n')
        const steps = lines
                .filter((it) => it.startsWith('  > '))
                .slice(0, MOST)
                .map((it) => it.slice(4, FEW))
        return [`### ${head}`, fence(steps), ...lines.filter((it) => it.startsWith('judged'))]
}

// @NOTE 命令の file 1 つと生成する file 1 つを一対一にする。命令 1 行ごとに、コードから取った根拠を 1 つ並べ、根拠の無い命令は「判定なし」と出す
const ruled = (name: string, head: string, seen: string[][]) => [
        `\`${name}.md\` の命令と 1 行ずつ対応する。右の列はコードから取った根拠で、「判定なし」は機械でまだ確かめていない命令。`,
        ...commands(readFileSync(join(OUT, `${name}.md`), 'utf8')).flatMap(({ title, lines }, at) => [`## ${title}`, table(['命令', head], lines.map((line, nth) => [line, seen[at]?.[nth] || '判定なし']))]),
]

const { errors, parts } = measure('@ai-ax', join(ROOT, 'packages'))

const hits = (...words: string[]) => errors.filter((it) => words.some((word) => it.includes(word))).length

// @NOTE guidelines.md の命令ごとに、gate (packages/procedural/chore の judge) が出す違反の文の一部を並べる
const GATES = [
        [['is in a directory under src', 'must not leave src', 'files under src over'], ['is not an entry'], ['edges over', 'children over'], ['must not import', 'share has', 'share must be', ' imports '], ['place must be', 'packages deep over', 'two packages have this name'], ['a function passed']],
        [['compiler and executor are in one memory'], [], [], ['files import each other'], [], ['joins typescript by no wasm', 'wasm entries over']],
]

const gated = GATES.map((rows) => rows.map((words) => (words.length ? `違反 ${hits(...words)} 件 (規則 ${words.length} 種: ${words.join(' / ')})` : '')))

const sum = (rows: typeof parts, key: string) => rows.reduce((all, it) => all + it.counts[key], 0)

const top = (key: string) => Math.max(...parts.map((it) => it.counts[key]))

const [declarative, procedural] = ['declarative', 'procedural'].map((kind) => sum(parts.filter((it) => it.at.split('/').at(-2) === kind), 'lines'))

const [compiler, executor] = ['compiler', 'executor'].map((role) => sum(parts.filter((it) => it.at.split('/').includes(role)), 'lines'))

const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((it) => (it.isDirectory() ? (['node_modules', 'target', 'dist'].includes(it.name) ? [] : walk(join(dir, it.name))) : it.name.endsWith('.wasm') ? [join(dir, it.name)] : []))

const wasms = walk(join(ROOT, 'packages')).map((file): [string, number] => [file.slice(ROOT.length + 1), statSync(file).size]).sort((a, b) => b[1] - a[1])

const outer = parts.flatMap((it) => [...new Set(it.outer)])

const MACHINES: [string, any, Record<string, any[]>][] = [['core', CORE, {}], ['server/db', db.OPS, db.listing()], ['server/r2', r2.OPS, r2.listing()], ['server/ui', ui.OPS, {}]]

const sized = [
        [
                `130 行を超える file ${hits(' is over ')} 件`,
                `src の file 最大 ${top('files')} (上限 7)、edge 最大 ${top('edges')} (上限 3)、share の違反 ${hits('share has')} 件`,
                `depth 最大 ${top('depth')} (上限 8)、package ${parts.length}、declarative ${declarative} 行 (token は未計測)`,
                '',
                `declarative ${declarative} 行 : procedural ${procedural} 行 = 1 : ${(procedural / declarative).toFixed(2)}、compiler ${compiler} 行 : executor ${executor} 行 = 1 : ${(executor / compiler).toFixed(2)}`,
        ],
        [
                `wasm ${wasms.length} 個、合計 ${wasms.reduce((all, it) => all + it[1], 0)} bytes、最大 ${wasms[0][1]} bytes (${wasms[0][0].split('/').slice(-6, -2).join('/')})`,
                MACHINES.map(([name, ops]) => `${name} ${Object.keys(ops).length} 種`).join('、'),
                MACHINES.filter(([, , listing]) => Object.keys(listing).length).map(([name, , listing]) => `${name} ${Object.keys(listing).length} 本、instruction ${Object.values(listing).reduce((all, rows) => all + rows.length, 0)} 行`).join('、'),
                `外部の package ${new Set(outer).size} 種、2 つ以上の package から直接使われる外部の package ${[...new Set(outer)].filter((name) => outer.filter((it) => it === name).length > 1).length} 種`,
                numbers.map((key) => `${key} ${(db as any)[key]}`).join('、'),
        ],
]

const SUM = 40

const total = dst('0', String(SUM), String(TURNS))

const [, seeds, ng, steps, gets, puts, bytes] = (/seeds (\d+) ng (\d+) steps (\d+) get (\d+) put (\d+) bytes (\d+)/.exec(total) ?? []).map(Number)

const [judged, used]: Record<string, number[]>[] = ['judged', 'used'].map((name) => JSON.parse(total.split('\n').find((it) => it.startsWith(name))?.replace(/^[^{]*/, '') ?? '{}'))

const spent = [
        [`database の状態空間 ${seeds} seed: 操作 ${steps} 回に GET ${gets} 回、PUT ${puts} 回 (操作 1 回あたり GET ${(gets / steps).toFixed(3)} 回、PUT ${(puts / steps).toFixed(3)} 回)`, '', `PUT 1 回あたり ${Math.round(bytes / puts)} bytes (合計 ${bytes} bytes)`],
        [
                `database の状態空間 ${seeds} seed、${steps} step、NG ${ng} seed`,
                `規則 ${Object.keys(judged).length} 個: 成立 ${Object.values(judged).reduce((all, it) => all + it[0], 0)} 回、違反 ${Object.values(judged).reduce((all, it) => all + it[1], 0)} 回、1 度も評価されない規則 ${Object.values(judged).filter((it) => it[0] + it[1] === 0).length} 個`,
                `操作 ${Object.keys(used).length} 種: 1 度も accept されない操作 ${Object.values(used).filter((it) => it[0] === 0).length} 種`,
        ],
]

const RULES: Record<string, Record<string, string>> = Object.fromEntries([['database', Object.fromEntries(axes)], ...WORLDS.map(([title, world]): [string, Record<string, string>] => [title, world.layer().world.rules])])

// @NOTE coverages.md の命令ごとに、その命令を判定する規則を「状態空間 axis」で並べる。規則が消えたら「規則が無い」と出る
const COVERS = [
        [
                ['endpoint room', 'endpoint hook', 'endpoint said', 'endpoint open', 'service の状態空間 fence', 'service の状態空間 link', 'service の状態空間 guest', 'database writer', 'file 一覧の操作 race', '公開した page race'],
                ['endpoint page', 'endpoint shut', 'service の状態空間 fence', '公開した page clean', '公開した page image', '公開した page shut', 'file 一覧の操作 shut', '公開 form の回答 shut'],
                [],
                ['database kept', 'database durable', 'database lost', 'service の状態空間 done', 'service の状態空間 durable', 'service の状態空間 back', 'service の状態空間 woken', 'service の状態空間 both', 'service の状態空間 two', '文字の入力 held', '文字の入力 kept', '値の書き込み typed', '値の書き込み alone', '値の書き込み other', '列と field の undo far', '列と field の undo kept', '列と field の undo again', '2 人の layout の undo kept', '2 人の layout の undo said', '2 人の layout の undo mine', 'file 一覧の操作 calm', 'file 一覧の操作 kept', 'file 一覧の操作 empty', '公開 form の回答 once', '公開 form の回答 own', '公開 form の回答 clean', '大きい database open', '大きい database edit'],
                ['database intact', 'database half', 'database both', 'database undo', 'database round', 'database view', 'database batch', 'service の状態空間 half', 'service の状態空間 near', 'service の状態空間 copy', 'service の状態空間 pair', 'service の状態空間 refs', 'service の状態空間 undo', 'service の状態空間 redo', 'service の状態空間 intact', '列と field の undo undo', '列と field の undo half', '列と field の undo gone', '列と field の undo named', '表の操作 undo', '表の操作 shown', 'layout の操作 half', 'layout の操作 tidy', 'layout の操作 leaf', '2 人の layout の undo half', '2 人の layout の undo sound', '2 人の layout の undo back', 'file 一覧の操作 shelf', 'file 一覧の操作 undo', '公開 form の回答 saved', '公開した page fault', '大きい database fault'],
                ['endpoint room', 'endpoint said', 'file 一覧の操作 kept', '公開 form の回答 once', '公開した page fault', '大きい database fault'],
        ],
        [
                ['service の状態空間 still'],
                ['reconnect calm', 'reconnect quick', 'reconnect back', 'reconnect shut', 'service の状態空間 back'],
                ['service の状態空間 still', 'service の状態空間 woken'],
                [],
                ['service の状態空間 once', 'service の状態空間 vain', 'database count', 'chat の操作 shut', 'chat の操作 halt', 'chat の操作 aloud', 'chat の操作 ear', '公開 form の回答 once'],
                ['reconnect calm', 'reconnect shut'],
        ],
]

const covered = COVERS.map((rows) => rows.map((names) => (names.length ? `規則 ${names.length} 個: ${names.map((name) => (RULES[name.slice(0, name.lastIndexOf(' '))]?.[name.slice(name.lastIndexOf(' ') + 1)] ? name : `${name} (規則が無い)`)).join('、')}` : '')))

page(join(OUT, 'packages.md'), 'package tree (生存性の定性化)', [...ruled('guidelines', '判定', gated), ...structure('@ai-ax', join(ROOT, 'packages'), 'laid')])

page(join(OUT, 'machines.md'), 'compiler が executor に渡す命令 (生存性の定量化)', [...ruled('reductions', '計測値', sized), ...structure('@ai-ax', join(ROOT, 'packages'), 'weighed'), ...MACHINES.flatMap(([name, ops, listing], at) => [...machine(name, ops, listing), ...(at === 1 ? [table(numbers, [numbers.map((key) => (db as any)[key])])] : [])])])

page(join(OUT, 'scenarios.md'), 'database の状態空間の計測値と trace (安全性の定量化)', [...ruled('allocations', '計測値', spent), ...SEEDS.flatMap(played)])

page(join(OUT, 'simulates.md'), 'DST の規則と状態空間 (安全性の定性化)', [...ruled('coverages', '規則', covered), '## database の状態空間の規則', table(['axis', '規則'], axes), '## 状態空間', table(['use', 'event'], [[uses.join('、'), events.join('、')]]), ...WORLDS.flatMap(([title, world]) => [`## ${title}の規則`, table(['axis', '規則'], Object.entries(world.layer().world.rules))])])
