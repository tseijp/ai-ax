import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { OPS as CORE } from '@ai-ax/core-executor'
import { grow, next, space } from '@ai-ax/test-compiler'
import { R } from '@ai-ax/test-compiler-plan-share'
import { AXES, EVENTS, USES } from '@ai-ax/test-share'
import { dims, forms, handed, invariants, machine, page, plans, regions, seeded, structure, table, turn, world } from 'ai-ax/chore'
import * as db from 'ai-ax/server/db'
import * as r2 from 'ai-ax/server/r2'
import * as ui from 'ai-ax/server/ui'
import { test } from 'ai-ax/test'
import { sim, world as found } from '../../../../projects/test/sim.ts'

const HERE = dirname(fileURLToPath(import.meta.url))

const ROOT = resolve(HERE, '../../../..')

const OUT = resolve(HERE, '../references')

const TURNS = 10

const PAIRS = USES.length * EVENTS.length

const REAL = found.layer().world

const REGS = Object.fromEntries(Object.entries(R).map(([name, at]) => [at, name]))

const TOY = test({ kinds: { node: { vm: 'vm', store: 'store', load: { form: 'load', input: {} }, flush: { form: 'save', input: {} } } } })

const FACTS: any = { now: 0, alive: { node1: 'node' }, kinds: { node1: 'node' }, memo: { 'forms/node/vm': [{ name: 'put', state: 'done', words: [], fields: { key: 'word' } }] }, pools: {}, stores: {}, held: '' }

const regionOf = (seed: number) => space(TOY.layer().world, seed, TURNS)

const stepsOf = (seed: number, at: number) => next(TOY.layer().world, regionOf(seed), at, FACTS)

const stormOf = (seed: number) => Array.from({ length: TURNS - 1 }, (_, at) => stepsOf(seed, at + 1)).reduce((best, steps) => (steps.length > best.length ? steps : best), [])

const texts = [...new Set(Array.from({ length: 200 }, (_, seed) => regionOf(seed).text))].sort()

const numbers = Object.keys(db).filter((key) => typeof (db as any)[key] === 'number')

page(join(OUT, 'packages.md'), 'package の木', structure('@ai-ax', join(ROOT, 'packages')))

page(join(OUT, 'machines.md'), 'compiler が executor に渡す命令', [
        ...machine('core', CORE, {}),
        ...machine('server/db', db.OPS, db.listing()),
        table(numbers, [numbers.map((key) => (db as any)[key])]),
        ...machine('server/r2', r2.OPS, r2.listing()),
        ...machine('server/ui', ui.OPS, {}),
])

page(join(OUT, 'simulates.md'), 'DST の世界、状態空間、不変条件', [
        ...world(REAL),
        '## 入力の形',
        ...(await forms(sim)),
        '## 不変条件',
        ...invariants(TOY.listing(), AXES, REGS),
        '## 状態空間',
        ...dims({ use: USES, event: EVENTS, bulk: REAL.bulk.map((rows: number, at: number) => `${at} (1 入力 ${rows} 行まで、store を ${REAL.fill[at]} B まで埋めてから始める)`), text: texts }),
        ...regions(regionOf, PAIRS * REAL.bulk.length),
        '## use ごとの 1 turn',
        ...USES.flatMap((use, at) => turn(use, stepsOf(at, 1))),
        '## event が起きる turn',
        ...EVENTS.flatMap((event, at) => turn(event, stormOf(at * USES.length))),
        '## bulk ごとの準備 (store が埋まるまで繰り返す 1 回分)',
        ...REAL.bulk.flatMap((_: number, at: number) => turn(`bulk ${at}`, grow(TOY.layer().world, regionOf(at * PAIRS), FACTS, 0))),
        '## 最後の turn',
        ...turn('tail', stepsOf(0, TURNS)),
        '## step の中身',
        ...plans(TOY.listing(), REGS),
])

page(join(OUT, 'scenarios.md'), 'database の世界で起きたこと', ['## 手書きの scenario', ...(await handed(join(ROOT, 'projects/test/hand'), /\.ts$/)), '## seed から作った scenario', ...(await seeded(sim, 6))])
