import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { fence, table } from './md.ts'
import type { Part } from './md.ts'

type Sim = (options: any) => any

const _FEW = 120

const _shares = (rows: Record<string, number[]>) => Object.keys(rows).map((name) => `${name} ${rows[name][0]}/${rows[name][0] + rows[name][1]}`).join('、')

const _failed = ({ fails }: any): Part[] => (fails.length ? [table(['番号', 'axis', '規則', '扱い'], fails.map((fail: any) => [fail.at, fail.axis, fail.note, fail.known || '不一致']))] : [])

export const vacuous = ({ axes, used }: any): string[] => {
        const rare = Object.keys(used).filter((name) => used[name][0] * 3 < used[name][1])
        return [...Object.keys(axes).filter((name) => axes[name][0] + axes[name][1] === 0), ...rare]
}

export const summary = (name: string, report: any): Part[] => [`### ${name}: ${report.title}`, _shares(report.axes) || '判定なし', ..._failed(report)]

export const world = ({ rules, known }: any): Part[] => [
        '## 規則',
        table(['axis', '規則'], Object.entries(rules)),
        '## 既知として宣言した不一致',
        table(['規則', '観測'], Object.entries(known)),
]

export const forms = async (sim: Sim): Promise<Part[]> => {
        const rows = sim({ title: 'forms' }).forms.map(({ name, fields }: any) => [name, Object.keys(fields).map((field) => `${field}: ${fields[field]}`).join('、') || '-'])
        return ['型は word = 文字列、count = 数、flag = 真偽、words = 文字列の列、table = 行の列、none = null、one:[…] = 列挙、skip = 生成できない、先頭の ? = 省略可。', table(['入力', 'field: 型'], rows)]
}

export const handed = async (dir: string, pick: RegExp): Promise<Part[]> => {
        const files = readdirSync(dir).filter((file) => pick.test(file)).sort()
        const parts: Part[] = []
        for (const file of files) parts.push(...summary(file, (await import(pathToFileURL(join(dir, file)).href)).default))
        return parts
}

export const played = async (sim: Sim, seed: number, turns: number) => {
        const t = sim({ title: `seed ${seed}`, seed })
        await t.explore({ seed, turns })
        return t.done()
}

export const seeded = async (sim: Sim, turns: number, seed = 0, seen: string[] = []): Promise<Part[]> => {
        const report = await played(sim, seed, turns)
        const { use, event, text } = report.region
        const key = `${use}/${event}`
        if (seen.includes(key)) return []
        const parts: Part[] = [`### seed ${seed}: ${key}/${text}`, _shares(report.axes), fence(report.log.map((it: string) => it.slice(0, _FEW))), ..._failed(report)]
        return [...parts, ...(await seeded(sim, turns, seed + 1, [...seen, key]))]
}
