import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { played, vacuous } from '@ai-ax/chore-docs'

const _FEW = 160

const _TRIES = 20

const _out = (text: string) => void process.stdout.write(`${text}\n`)

const _load = (file: string) => import(pathToFileURL(resolve(file)).href)

const _unknown = (report: any): any[] => report.fails.filter((fail: any) => !fail.known)

const _counts = (rows: Record<string, number[]>) => Object.keys(rows).sort().map((name) => `${name} ${rows[name].join('/')}`).join(' ')

const _shown = (name: string, report: any) => {
        _out(`${_unknown(report).length ? 'NG' : 'ok'} ${name} steps ${report.steps} | ${_counts(report.axes)}`)
        for (const { axis, at, note, known, step, seen } of report.fails) _out(`   ${known ? `known ${known}` : 'fail'} [${axis}] #${at} ${step.slice(0, _FEW)}\n      ${note}\n      ${seen}`)
        if (process.env.TRACE) report.log.forEach((line: string, at: number) => _out(`   > ${at + 1} ${line}`))
}

const _ended = (bad: number) => void process.stdout.write('', () => process.exit(bad ? 1 : 0))

const _hand = async (files: string[]) => {
        let bad = 0
        for (const file of files) {
                const report = (await _load(file)).default
                _shown(file, report)
                bad += _unknown(report).length
        }
        _ended(bad)
}

const _docs = async (files: string[]) => {
        for (const file of files.filter((name) => !name.startsWith('-'))) await _load(file)
        process.exit()
}

const _added = (sum: Record<string, number[]>, more: Record<string, number[]>) => Object.keys(more).forEach((name) => (sum[name] = [0, 1].map((at) => (sum[name]?.[at] ?? 0) + more[name][at])))

const _never = (used: Record<string, number[]>, known: Record<string, string>) => Object.keys(used).filter((name) => used[name][0] === 0 && used[name][1] >= _TRIES && !Object.hasOwn(known, name.split('.')[0]))

const _bare = (forms: any[] = [], fields: Record<string, number[]>) => {
        const all = forms.flatMap((form) => Object.keys(form.fields).map((it) => `${form.name}.${it}`))
        const rest = all.filter((name) => !fields[name]?.[0])
        return `fields ${all.length - rest.length}/${all.length} never accepted: ${rest.join(' ') || 'none'}`
}

const _paired = (pairs: Record<string, number[]>) => {
        const [all, names] = [Object.keys(pairs), new Set(Object.keys(pairs).flatMap((it) => it.split(' ')))]
        return `pairs ${all.length}/${names.size ** 2}`
}

const _seeds = async (file: string, range: string, turns: number) => {
        const [from, to = from] = range.split('-').map(Number)
        const { sim, world } = await _load(file)
        const sum = { axes: {}, used: {}, fields: {}, pairs: {} }
        const began = process.uptime()
        let [bad, steps] = [0, 0]
        for (let seed = from; seed <= to; seed++) {
                const report = await played(sim, seed, turns)
                const { use, event, text } = report.region
                _shown(`seed ${seed} ${use}/${event}/${text}`, report)
                _added(sum.axes, report.axes)
                _added(sum.used, report.used)
                _added(sum.fields, report.fields ?? {})
                _added(sum.pairs, report.pairs ?? {})
                steps += report.steps
                bad += Number(_unknown(report).length > 0)
        }
        _out(`--- seeds ${to - from + 1} ng ${bad} steps ${steps} ${Math.round(process.uptime() - began)}s`)
        _out(`judged [yes/no] ${_counts(sum.axes)}\nused [ok/refused] ${_counts(sum.used)}\nvacuous ${vacuous(sum).join(' ') || 'none'}\n${_bare(sim({ title: 'forms' }).forms, sum.fields)} ${_paired(sum.pairs)}`)
        const never = _never({ ...sum.used, ...sum.fields }, world?.layer().world.known ?? {})
        if (never.length > 0) _out(`NG never accepted: ${never.join(' ')}`)
        _ended(bad + never.length)
}

const _stuck = () => {
        _out('NG stopped before the end: something never settled')
        process.exit(1)
}

export const run = ([mode, ...rest]: string[]) => {
        process.once('beforeExit', _stuck)
        const modes: Record<string, () => any> = {
                seed: () => _seeds(rest[0], rest[1] ?? '0', Number(rest[2] ?? 40)),
                docs: () => _docs(rest),
                pkg: () => _docs(rest),
        }
        return (modes[mode] ?? (() => _hand([mode, ...rest].filter(Boolean))))()
}
