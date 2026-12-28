import { execFileSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { OPS as CORE } from '@ai-ax/core-compiler'
import { fence, machine, page, structure, table } from 'ai-ax/chore'
import * as db from 'ai-ax/server/db'
import * as r2 from 'ai-ax/server/r2'
import * as ui from 'ai-ax/server/ui'
import { test } from 'ai-ax/test'
import { world as TALK } from '../../../../projects/test/ai/talk.ts'
import { world as VALUES } from '../../../../projects/test/db/cast.ts'
import { world as LARGE } from '../../../../projects/test/db/large.ts'
import { world as TABLE } from '../../../../projects/test/db/desk.ts'
import { world as TYPING } from '../../../../projects/test/db/type.ts'
import { world as DOOR } from '../../../../projects/test/door.ts'
import { world as LINE } from '../../../../projects/test/line.ts'
import { world as SHELF } from '../../../../projects/test/r2/drive.ts'
import { world as INBOX } from '../../../../projects/test/r2/inbox.ts'
import { world as SITE } from '../../../../projects/test/r2/site.ts'
import { world as SEATS } from '../../../../projects/test/seat.ts'
import { world as SHAPES } from '../../../../projects/test/ui/page.ts'
import { world as PAIRS } from '../../../../projects/test/ui/pair.ts'

const HERE = dirname(fileURLToPath(import.meta.url))

const ROOT = resolve(HERE, '../../../..')

const OUT = resolve(HERE, '../references')

const SEEDS = [0, 5, 10, 15, 16]

const TURNS = 3

const FEW = 160

const MOST = 60

const WORLDS: [title: string, world: ReturnType<typeof test>][] = [['service の世界', test()], ['入口', DOOR], ['接続のやり直し', LINE], ['列と記入欄の取り消し', SEATS], ['表の操作', TABLE], ['値の書き込み', VALUES], ['大きい database', LARGE], ['文字の入力', TYPING], ['配置の操作', SHAPES], ['2 人の配置の取り消し', PAIRS], ['file 一覧の操作', SHELF], ['公開 form の回答', INBOX], ['公開した page', SITE], ['chat の操作', TALK]]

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

page(join(OUT, 'packages.md'), 'package の木', structure('@ai-ax', join(ROOT, 'packages')))

page(join(OUT, 'machines.md'), 'compiler が executor に渡す命令', [...machine('core', CORE, {}), ...machine('server/db', db.OPS, db.listing()), table(numbers, [numbers.map((key) => (db as any)[key])]), ...machine('server/r2', r2.OPS, r2.listing()), ...machine('server/ui', ui.OPS, {})])

page(join(OUT, 'scenarios.md'), 'database の世界で起きたこと', SEEDS.flatMap(played))

page(join(OUT, 'simulates.md'), 'DST の規則と状態空間', ['## database の世界の規則', table(['axis', '規則'], axes), '## 状態空間', table(['use', 'event'], [[uses.join('、'), events.join('、')]]), ...WORLDS.flatMap(([title, world]) => [`## ${title}の規則`, table(['axis', '規則'], Object.entries(world.layer().world.rules))])])
