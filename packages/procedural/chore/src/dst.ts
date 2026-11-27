import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { fence, line, named, show, table } from './md.ts'
import type { Part } from './md.ts'

const QUIET = ['clock', 'until', 'learn']

const SHADOW = /['*?]$/

const _stepOf = (step: any[]) => [step[0], step[1], step[2]?.form ?? step[2]].filter((part) => part !== undefined && part !== null && typeof part !== 'object').join(' ')

const _axes = (report: any) => Object.keys(report.axes).map((axis) => `${axis} ${report.axes[axis].pass}/${report.axes[axis].pass + report.axes[axis].fail + report.axes[axis].known}`).join('、')

const _costs = (report: any) => `費用 (GET 換算): 観測 ${report.cost.observed}、丸ごと保存 ${report.cost.whole}、保存待ち ${report.cost.held}、待ちの基準 ${report.cost.ideal}`

const _fails = (report: any): Part[] => (report.fails.length ? [table(['step', 'axis', '不変条件', '扱い'], report.fails.map((fail: any) => [`${fail.at} ${_stepOf(fail.step ?? [])}`, fail.axis, fail.note, fail.known || '不一致']))] : [])

const _snap = (facts: any) => ({ now: facts.now, alive: Object.keys(facts.alive).filter((node) => !SHADOW.test(node)).sort(), stores: Object.fromEntries(Object.keys(facts.stores).filter((name) => !SHADOW.test(name)).map((name) => [name, facts.stores[name]])) })

const _moved = (before: any, after: any): string[] =>
        Object.keys(after.stores).flatMap((name) => {
                const [old, now]: string[][] = [before.stores[name]?.keys ?? [], after.stores[name].keys]
                const size = after.stores[name].bytes - (before.stores[name]?.bytes ?? 0)
                return [...now.filter((key) => !old.includes(key)).map((key) => `+${key}`), ...old.filter((key) => !now.includes(key)).map((key) => `-${key}`), ...(size ? [`${size > 0 ? '+' : ''}${size}B`] : [])]
        })

export const invariants = (listing: Record<string, any[][]>, axes: string[], regs: Record<string, string> = {}): Part[] => {
        const found = Object.keys(listing).flatMap((kind) => listing[kind].filter((row) => row[1] === 'check' && Array.isArray(row[5]?.[1])).map((row) => [String(row[5][0]), kind, String(row[5][2]), named(`${show(row[5][1][0])} ${row[5][1][1]} ${show(row[5][1][2])}`, regs)]))
        const order = (axis: string) => (axes.includes(axis) ? axes.indexOf(axis) : axes.length)
        return [table(['axis', 'step', '不変条件', '成立の条件'], [...found].sort((a, b) => order(a[0]) - order(b[0]) || a[1].localeCompare(b[1])))]
}

export const plans = (listing: Record<string, any[][]>, regs: Record<string, string> = {}): Part[] => Object.keys(listing).filter((kind) => listing[kind].length > 0).flatMap((kind): Part[] => [`### ${kind}`, fence(listing[kind].map((row) => line(row, { regs })))])

export const regions = (regionOf: (seed: number) => any, count: number): Part[] => [table(['seed', 'use', 'event', 'bulk', 'text', 'node'], Array.from({ length: count }, (_, seed) => [seed, regionOf(seed).use, regionOf(seed).event, regionOf(seed).bulk, regionOf(seed).text, Object.keys(regionOf(seed).nodes).map((kind) => `${kind}×${regionOf(seed).nodes[kind].length}`).join(' ')]))]

export const dims = (found: Record<string, any[]>): Part[] => [table(['次元', '値', '数'], Object.keys(found).map((name) => [name, found[name].join('、'), found[name].length])), `組み合わせは ${Object.values(found).map((list) => list.length).join(' × ')} = ${Object.values(found).reduce((total, list) => total * list.length, 1)} 通り。`]

export const turn = (title: string, steps: any[][]): Part[] => [`### ${title}`, fence(steps.map(show))]

export const world = ({ kinds, policy, cost, known }: any): Part[] => [
        '## node の種類',
        table(['kind', 'vm', 'store', '宛先', '数', 'store 以外の状態', '起動時', '保存時'], Object.keys(kinds).map((name) => [name, kinds[name].vm, kinds[name].store, kinds[name].to || '-', kinds[name].count.join('〜'), kinds[name].volatile ? 'あり' : 'なし', show(kinds[name].load), show(kinds[name].flush)])),
        '## 時間 (秒) と費用 (GET 換算) の重み',
        table([...Object.keys(policy), ...Object.keys(cost)], [[...Object.values(policy), ...Object.values(cost)]]),
        '## 既知として宣言した不一致',
        table(['不変条件', '観測'], Object.keys(known).map((note) => [note, known[note]])),
]

export const forms = async (sim: (options: any) => any): Promise<Part[]> => {
        const t = sim({ title: 'forms' })
        await t.explore({ seed: 0, turns: 1 })
        const memo = t.facts().memo
        const keys = Object.keys(memo).filter((key) => key.startsWith('forms/'))
        const shapes = [...new Set(keys.map((key) => JSON.stringify(memo[key])))]
        const rows = shapes.flatMap((shape) => JSON.parse(shape).map((form: any) => [keys.filter((key) => JSON.stringify(memo[key]) === shape).map((key) => key.slice(6)).join('、'), form.name, Object.keys(form.fields).map((field) => `${field}: ${form.fields[field] || 'word'}`).join('、') || '-', form.state ?? '未定']))
        await t.done()
        return ['型は word = 文字列、count = 数、flag = 真偽、words = 文字列の列、table = 行の列、none = null、one:[…] = 列挙、skip = 作れない、先頭の ? = 省略可。状態が done の入力だけを seed が使う。', table(['kind/vm', '入力', 'field: 型', '状態'], rows)]
}

export const summary = (name: string, report: any): Part[] => [`### ${name}: ${report.title}`, _axes(report), _costs(report), ..._fails(report)]

const _traced = async (sim: (options: any) => any, seed: number, turns: number) => {
        const seen: { step: any[]; at: any }[] = []
        const t = sim({ title: `seed ${seed}`, trace: (step: any[]) => void seen.push({ step, at: _snap(t.facts()) }) })
        const region = await t.explore({ seed, turns })
        const report = await t.done()
        const last = _snap(t.facts())
        const rows = seen.map(({ step, at }, index) => [index + 1, at.now, _stepOf(step), _moved(at, seen[index + 1]?.at ?? last).join(' '), at.alive.join(' ')])
        const kept = rows.filter((row) => !QUIET.includes(String(row[2]).split(' ')[0]) || row[3] !== '')
        const parts: Part[] = [`### seed ${seed}: ${region.use} / ${region.event} / bulk ${region.bulk} / ${region.text}`, _axes(report), _costs(report), table(['#', '時刻 (秒)', 'step', 'store の変化', '起動中の node'], kept), ..._fails(report)]
        return { keys: [`${region.use}/${region.event}`, `bulk ${region.bulk}`], parts }
}

export const timeline = (sim: (options: any) => any, seed: number, turns: number): Promise<Part[]> => _traced(sim, seed, turns).then((found) => found.parts)

export const handed = async (dir: string, pick: RegExp): Promise<Part[]> => {
        const parts: Part[] = []
        for (const name of readdirSync(dir).filter((file: string) => pick.test(file)).sort()) parts.push(...summary(name, (await import(pathToFileURL(join(dir, name)).href)).default))
        return parts
}

export const seeded = async (sim: (options: any) => any, turns: number, seed = 0, seen: string[] = [], period = 0): Promise<Part[]> => {
        const found = await _traced(sim, seed, turns)
        const span = period || (seen.includes(found.keys[0]) ? seed : 0)
        if (found.keys.every((key) => seen.includes(key))) return []
        return [...found.parts, ...(await seeded(sim, turns, seed + (span || 1), [...seen, ...found.keys], span))]
}
