import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const LIMIT = 1800000

const TOTALS = ['observed', 'whole', 'held', 'ideal'] as const

const _out = (text: string) => void process.stdout.write(`${text}\n`)

const _load = (file: string) => import(pathToFileURL(resolve(file)).href)

const _unknown = (report: any): any[] => (report?.fails ?? []).filter((fail: any) => !fail.known)

const _shown = (name: string, report: any) => {
        const axes = Object.keys(report.axes).map((axis) => `${axis} ${report.axes[axis].pass}/${report.axes[axis].pass + report.axes[axis].fail + report.axes[axis].known}`)
        _out(`${_unknown(report).length ? 'NG' : 'ok'} ${name} steps ${report.steps} cost ${report.cost.observed} / ${report.cost.whole} wait ${report.cost.held} / ${report.cost.ideal} | ${axes.join(' ')}`)
        for (const fail of report.fails) _out(`   ${fail.known ? `known ${fail.known}` : 'fail'} [${fail.axis}] #${fail.at} ${JSON.stringify(fail.step ?? null).slice(0, 160)}\n      ${fail.note}\n      ${fail.seen}`)
}

const _hand = async (files: string[]) => {
        let bad = 0
        for (const file of files) {
                const report = (await _load(file)).default
                _shown(file, report)
                bad += _unknown(report).length
        }
        process.exit(bad ? 1 : 0)
}

const _docs = async (files: string[]) => {
        for (const file of files.filter((name) => !name.startsWith('-'))) await _load(file)
        process.exit()
}

const _one = async (file: string, seed: number, turns: number) => {
        const trace = process.env.TRACE ? (step: any) => void process.stderr.write(`${JSON.stringify(step).slice(0, 200)}\n`) : undefined
        const t = (await _load(file)).sim({ title: `seed ${seed}`, trace })
        const region = await t.explore({ seed, turns })
        const report = await t.done()
        process.stdout.write(`@@${JSON.stringify({ seed, region, report, script: report.fails.length ? t.script().slice(0, 400000) : '' })}\n`, () => process.exit(0))
}

const _ledger = (runs: any[], seconds: number) => {
        const axes = [...new Set(runs.flatMap((found) => Object.keys(found.report?.axes ?? {})))]
        const total = Object.fromEntries(TOTALS.map((name) => [name, runs.reduce((sum, found) => sum + (found.report?.cost[name] ?? 0), 0)]))
        const regions = [...new Set(runs.flatMap((found) => Object.keys(found.report?.regions ?? {})))].sort().map((name) => `${name}=${runs.filter((found) => found.report?.regions[name]).length}`)
        _out(`--- ledger: ${runs.length} seeds, ${seconds}s, crashed ${runs.filter((found) => !found.report).length}`)
        for (const axis of axes) {
                const judged = runs.filter((found) => found.report?.axes[axis])
                const clean = judged.filter((found) => found.report.axes[axis].fail === 0)
                _out(`${axis.padEnd(8)} ${Math.floor((clean.length / Math.max(1, judged.length)) * 100)} (${clean.length}/${judged.length})`)
        }
        _out(`cost observed ${total.observed.toFixed(1)} whole ${total.whole.toFixed(1)} ratio ${(total.observed / Math.max(1, total.whole)).toFixed(3)}`)
        _out(`wait held ${total.held.toFixed(1)} ideal ${total.ideal.toFixed(1)} strain ${(total.held / Math.max(1, total.ideal)).toFixed(3)}`)
        _out(`regions ${regions.join(' ')}`)
}

const _seeds = (self: string, file: string, range: string, turns: number) => {
        const [from, to = from] = range.split('-').map(Number)
        const began = Date.now()
        const runs: any[] = []
        const keep = (seed: number, script: string) => {
                mkdirSync(join(dirname(resolve(file)), 'fails'), { recursive: true })
                writeFileSync(join(dirname(resolve(file)), 'fails', `seed-${seed}.ts`), script)
        }
        for (let seed = from; seed <= to; seed++) {
                const got = spawnSync(process.execPath, [...process.execArgv, self, 'one', file, String(seed), String(turns)], { encoding: 'utf8', maxBuffer: 1 << 29, timeout: LIMIT })
                const text = got.stdout.split('\n').find((line: string) => line.startsWith('@@'))
                const found = text ? JSON.parse(text.slice(2)) : { seed, report: null, script: '' }
                runs.push(found)
                if (found.report) _shown(`seed ${seed} ${found.region.use}/${found.region.event}/bulk${found.region.bulk}/${found.region.text}`, found.report)
                if (!found.report) _out(`NG seed ${seed} crashed (exit ${got.status} ${got.signal ?? ''})\n${(got.stderr || got.stdout).slice(-1200)}`)
                if (found.script && _unknown(found.report).length) keep(seed, found.script)
        }
        _ledger(runs, Math.round((Date.now() - began) / 1000))
        process.exitCode = runs.some((found) => !found.report || _unknown(found.report).length) ? 1 : 0
}

export const run = (self: string, [mode, ...rest]: string[]) => {
        const modes: Record<string, () => any> = {
                seed: () => _seeds(self, rest[0], rest[1] ?? '0', Number(rest[2] ?? 40)),
                one: () => _one(rest[0], Number(rest[1]), Number(rest[2] ?? 40)),
                docs: () => _docs(rest),
                pkg: () => _docs(rest),
        }
        return (modes[mode] ?? (() => _hand([mode, ...rest].filter(Boolean))))()
}
