import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))

const ROOT = resolve(HERE, '../../packages')

const CORE = join(ROOT, 'declarative/core/src')

const KINDS = ['declarative', 'procedural']

const SKIP = ['packages', ...KINDS]

const ANCHORS = ['core', 'server', 'server/packages/db', 'server/packages/ui', 'server/packages/ai', 'client', 'client/packages/db', 'client/packages/ui', 'hono'].map((name) => join(ROOT, 'declarative', name))

const LIMIT = 1800000

const kidsOf = (dir: string): string[] => {
        const base = join(dir, 'packages')
        if (!existsSync(base)) return []
        return readdirSync(base).flatMap((name) => (KINDS.includes(name) ? readdirSync(join(base, name)).map((child) => join(base, name, child)) : [join(base, name)]))
}

const scan = (dir: string, found: [string, string][] = []): [string, string][] => {
        const entry = ['index.tsx', 'index.ts'].map((name) => join(dir, 'src', name)).find((path) => existsSync(path))
        const name = relative(ROOT, dir).split('/').filter((part) => !SKIP.includes(part)).join('-')
        if (entry) found.push([`@ai-ax/${name}`, entry])
        kidsOf(dir).forEach((kid) => scan(kid, found))
        return found
}

const PACKAGES = new Map(KINDS.flatMap((kind) => readdirSync(join(ROOT, kind)).flatMap((child) => scan(join(ROOT, kind, child)))))

const SCOPES: [string, string][] = [['@ai-ax', ROOT], ['@folder', resolve(HERE, '../../../folder/packages')], ['@player', resolve(HERE, '../../../player/packages')]]

const moduleOf = (text: string) => ({ url: `data:text/javascript,${encodeURIComponent(text)}`, format: 'module', shortCircuit: true })

const WORKERS = moduleOf('export const DurableObject = function (ctx, env) {\nthis.ctx = ctx\nthis.env = env\n}\nexport const WorkerEntrypoint = DurableObject\nexport const RpcTarget = function () {}\nexport const env = {}\n')

const entryOf = (specifier: string): string => {
        if (PACKAGES.has(specifier)) return PACKAGES.get(specifier)!
        if (specifier === 'ai-ax') return join(CORE, 'index.tsx')
        return specifier.startsWith('ai-ax/') ? join(CORE, `${specifier.slice(6)}.ts`) : ''
}

const anchorOf = (specifier: string): string => {
        const parts = specifier.split('/')
        const name = specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]
        const isBare = /^[@a-z]/i.test(specifier) && !specifier.includes(':')
        return isBare ? (ANCHORS.find((dir) => existsSync(join(dir, 'node_modules', name))) ?? '') : ''
}

const WASM = (path: string) => `import { readFileSync } from 'node:fs'\nexport default new WebAssembly.Module(readFileSync(${JSON.stringify(path)}))\n`

registerHooks({
        resolve(specifier, context, nextResolve) {
                const entry = entryOf(specifier)
                const anchor = entry ? '' : anchorOf(specifier)
                if (specifier === 'cloudflare:workers') return WORKERS
                const found = entry ? nextResolve(pathToFileURL(entry).href, context) : nextResolve(specifier, anchor ? { ...context, parentURL: pathToFileURL(join(anchor, 'index.js')).href } : context)
                return found.url.endsWith('.wasm') ? moduleOf(WASM(fileURLToPath(found.url))) : found
        },
})

const out = (text: string) => void process.stdout.write(`${text}\n`)

const load = (file: string) => import(pathToFileURL(resolve(file)).href)

const unknown = (report: any): any[] => (report?.fails ?? []).filter((fail: any) => !fail.known)

const show = (name: string, report: any) => {
        const axes = Object.keys(report.axes).map((axis) => `${axis} ${report.axes[axis].pass}/${report.axes[axis].pass + report.axes[axis].fail + report.axes[axis].known}`)
        out(`${unknown(report).length ? 'NG' : 'ok'} ${name} steps ${report.steps} cost ${report.cost.observed} / ${report.cost.whole} wait ${report.cost.held} / ${report.cost.ideal} | ${axes.join(' ')}`)
        for (const fail of report.fails) out(`   ${fail.known ? `known ${fail.known}` : 'fail'} [${fail.axis}] #${fail.at} ${JSON.stringify(fail.step ?? null).slice(0, 160)}\n      ${fail.note}\n      ${fail.seen}`)
}

const hand = async (files: string[]) => {
        let bad = 0
        for (const file of files) {
                const report = (await load(file)).default
                show(file, report)
                bad += unknown(report).length
        }
        process.exit(bad ? 1 : 0)
}

const one = async (file: string, seed: number, turns: number) => {
        const flags = () => Object.keys(t.facts().memo).filter((key) => key.endsWith('.sync')).map((key) => `${key}=${t.facts().memo[key]}`).join(' ')
        const sizes = () => `${Object.keys(t.facts().stores).map((name) => `${name}=${t.facts().stores[name].keys.map((key: string) => key.slice(0, 24)).join(',')}`).join(' ')} ${flags()}`
        const trace = process.env.TRACE ? (step: any) => void process.stderr.write(`${JSON.stringify(step).slice(0, 160)} | ${sizes()}\n`) : undefined
        const t: any = (await load(file)).sim({ title: `seed ${seed}`, trace })
        const region = await t.explore({ seed, turns })
        const report = await t.done()
        process.stdout.write(`@@${JSON.stringify({ seed, region, report, script: report.fails.length ? t.script().slice(0, 400000) : '' })}\n`, () => process.exit(0))
}

const ledger = (runs: any[], seconds: number) => {
        const axes = [...new Set(runs.flatMap((run) => Object.keys(run.report?.axes ?? {})))]
        const regions: Record<string, number> = {}
        const total = { observed: 0, whole: 0, held: 0, ideal: 0 }
        for (const run of runs) for (const name of Object.keys(run.report?.regions ?? {})) regions[name] = (regions[name] ?? 0) + 1
        for (const run of runs) for (const name of ['observed', 'whole', 'held', 'ideal'] as const) total[name] += run.report?.cost[name] ?? 0
        out(`--- ledger: ${runs.length} seeds, ${seconds}s, crashed ${runs.filter((run) => !run.report).length}`)
        for (const axis of axes) {
                const judged = runs.filter((run) => run.report?.axes[axis])
                const clean = judged.filter((run) => run.report.axes[axis].fail === 0)
                out(`${axis.padEnd(8)} ${Math.floor((clean.length / Math.max(1, judged.length)) * 100)} (${clean.length}/${judged.length})`)
        }
        out(`cost observed ${total.observed.toFixed(1)} whole ${total.whole.toFixed(1)} ratio ${(total.observed / Math.max(1, total.whole)).toFixed(3)}`)
        out(`wait held ${total.held.toFixed(1)} ideal ${total.ideal.toFixed(1)} strain ${(total.held / Math.max(1, total.ideal)).toFixed(3)}`)
        out(`regions ${Object.keys(regions).sort().map((name) => `${name}=${regions[name]}`).join(' ')}`)
}

const seeds = (file: string, range: string, turns: number) => {
        const [from, to = from] = range.split('-').map(Number)
        const began = Date.now()
        const runs: any[] = []
        const keep = (seed: number, script: string) => {
                mkdirSync(join(dirname(resolve(file)), 'fails'), { recursive: true })
                writeFileSync(join(dirname(resolve(file)), 'fails', `seed-${seed}.ts`), script)
        }
        for (let seed = from; seed <= to; seed++) {
                const got = spawnSync(process.execPath, [...process.execArgv, fileURLToPath(import.meta.url), 'one', file, String(seed), String(turns)], { encoding: 'utf8', maxBuffer: 1 << 29, timeout: LIMIT })
                const line = got.stdout.split('\n').find((text) => text.startsWith('@@'))
                const run = line ? JSON.parse(line.slice(2)) : { seed, report: null, script: '' }
                runs.push(run)
                if (run.report) show(`seed ${seed} ${run.region.use}/${run.region.event}/bulk${run.region.bulk}/${run.region.text}`, run.report)
                if (!run.report) out(`NG seed ${seed} crashed (exit ${got.status} ${got.signal ?? ''})\n${(got.stderr || got.stdout).slice(-1200)}`)
                if (run.script && unknown(run.report).length) keep(seed, run.script)
        }
        ledger(runs, Math.round((Date.now() - began) / 1000))
        process.exitCode = runs.some((run) => !run.report || unknown(run.report).length) ? 1 : 0
}

const shapes = async () => {
        const { shape } = await import('ai-ax/test')
        for (const [scope, root] of SCOPES) shape(scope, root).forEach(out)
}

const [mode, ...rest] = process.argv.slice(2)

const MODES: Record<string, () => any> = {
        seed: () => seeds(rest[0], rest[1] ?? '0', Number(rest[2] ?? 40)),
        one: () => one(rest[0], Number(rest[1]), Number(rest[2] ?? 40)),
        shape: shapes,
}

void (MODES[mode] ?? (() => hand([mode, ...rest].filter(Boolean))))()
