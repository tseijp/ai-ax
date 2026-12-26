import { execFileSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { OPS as CORE } from '@ai-ax/core-compiler'
import { fence, machine, page, structure, table } from 'ai-ax/chore'
import * as db from 'ai-ax/server/db'
import * as r2 from 'ai-ax/server/r2'
import * as ui from 'ai-ax/server/ui'
import { RULES } from '../../../../projects/dbms/test/desk.ts'

const HERE = dirname(fileURLToPath(import.meta.url))

const ROOT = resolve(HERE, '../../../..')

const OUT = resolve(HERE, '../references')

const SEEDS = [0, 5, 10, 15, 16]

const TURNS = 3

const FEW = 160

const MOST = 60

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

page(join(OUT, 'simulates.md'), 'DST の規則と状態空間', ['## 規則', table(['axis', '規則'], axes), '## 状態空間', table(['use', 'event'], [[uses.join('、'), events.join('、')]]), '## 表の操作の規則', table(['axis', '規則'], Object.entries(RULES))])
