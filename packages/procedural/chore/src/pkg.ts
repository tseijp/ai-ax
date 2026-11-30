import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'
import { childrenOf, nameOf, walk } from './pack.ts'

export interface Project {
        root: string
        scope: string
        main: string
        subpaths: string[]
}

interface Found {
        dir: string
        name: string
        entry: string
        deps: string[]
}

const OWNED: Record<string, string[]> = { 'package.json': ['name', 'private', 'type', 'exports', 'dependencies', 'devDependencies'], 'tsconfig.json': ['extends', 'compilerOptions', 'include'] }

const PLACEHOLDER = /^(import \{\} from '[^']+'\n)*export \{\}\n$/

const BAR = 20

const LIMIT = 20

const _isColor = process.stdout.isTTY && !process.env.NO_COLOR

const _paint = (code: number, text: string) => (_isColor ? `\x1b[${code}m${text}\x1b[0m` : text)

const _bar = (done: number, total: number) => `${_paint(32, '█'.repeat(Math.round((done / total) * BAR)))}${_paint(2, '░'.repeat(BAR - Math.round((done / total) * BAR)))} ${String(Math.round((done / total) * 100)).padStart(3)}%`

const _list = (title: string, items: string[]) => (items.length ? ['', `  ${title}`, ...items.slice(0, LIMIT).map((item) => `    ${item}`), ...(items.length > LIMIT ? [_paint(2, `    … 他 ${items.length - LIMIT} file`)] : [])] : [])

const _entryOf = (dir: string) => (basename(dirname(dir)) === 'declarative' ? './src/index.tsx' : './src/index.ts')

const _relative = (to: string, from: string) => (relative(from, to).startsWith('.') ? relative(from, to) : `./${relative(from, to)}`)

const _isOwned = (file: string) => !existsSync(file) || Object.keys(JSON.parse(readFileSync(file, 'utf8'))).every((key) => OWNED[basename(file)].includes(key))

const _isPlaceholder = (file: string) => !existsSync(file) || readFileSync(file, 'utf8').trim() === '' || PLACEHOLDER.test(readFileSync(file, 'utf8'))

const _shareOf = (dir: string) => {
        const share = basename(dirname(dir)) === 'declarative' ? join(dirname(dirname(dir)), 'procedural', 'share') : join(dirname(dir), 'share')
        return share !== dir && existsSync(share) ? [share] : []
}

const _closure = (byName: Map<string, Found>, deps: string[], seen = new Set<string>()): Set<string> => {
        for (const name of deps.filter((dep) => byName.has(dep) && !seen.has(dep))) _closure(byName, byName.get(name)!.deps, seen.add(name))
        return seen
}

const _write = (file: string, text: string) => {
        const isNew = !existsSync(file)
        if (!isNew && Buffer.from(text).equals(readFileSync(file))) return ''
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, text)
        return isNew ? '+' : '~'
}

const _report = (root: string, found: Found[], groups: Map<string, { impl: number; stub: number }>, written: string[], manual: string[], checked: number) => {
        const total = [...groups.values()].reduce((sum, row) => ({ impl: sum.impl + row.impl, stub: sum.stub + row.stub }), { impl: 0, stub: 0 })
        const width = Math.max(...[...groups.keys(), 'total'].map((name) => name.length))
        const cell = (value: any) => String(value).padStart(5)
        const line = (name: string, { impl, stub }: { impl: number; stub: number }) => `  ${name.padEnd(width)} ${cell(impl + stub)} ${cell(impl)} ${cell(stub)}  ${_bar(impl, impl + stub)}`
        const header = _paint(2, `  ${'package'.padEnd(width)} ${cell('total')} ${cell('impl')} ${cell('stub')}  実装済みの割合`)
        const changes = _list('書き込んだ file (+ 作成 / ~ 更新)', written.map((item) => _paint(item[0] === '+' ? 32 : 33, item)))
        return [`pkg: ${found.length} package / 書き込み ${written.length} file / 変更なし ${checked - written.length} file`, '', header, ...[...groups].map(([name, row]) => line(name, row)), _paint(2, `  ${'-'.repeat(width + 18)}`), line('total', total), ...changes, ..._list('手書きのまま残した file', manual), ''].join('\n')
}

export const scan = ({ root, scope, main, subpaths }: Project): Found[] => {
        const named = (dir: string) => (nameOf(scope, join(root, 'packages'), dir) === `${scope}/core` && main ? main : nameOf(scope, join(root, 'packages'), dir))
        const subs = (dir: string) => (named(dir) === main ? subpaths.map((sub) => `${scope}/${sub.replaceAll('/', '-')}`) : [])
        return childrenOf(root).flatMap(walk).map((dir) => ({ dir, name: named(dir), entry: join(dir, _entryOf(dir)), deps: [...new Set([...[..._shareOf(dir), ...childrenOf(dir)].map(named), ...subs(dir)])] }))
}

export const sync = (project: Project): string => {
        const { root, scope, main, subpaths } = project
        const found = scan(project)
        const byName = new Map(found.map((pkg) => [pkg.name, pkg]))
        const types: string[] = JSON.parse(readFileSync(join(root, 'tsconfig.json'), 'utf8')).compilerOptions.types ?? []
        const written: string[] = []
        const manual: string[] = []
        const groups = new Map<string, { impl: number; stub: number }>()
        let checked = 0
        const json = (value: any) => `${JSON.stringify(value, null, 8)}\n`
        const apply = (file: string, isOurs: boolean, text: string) => {
                if (!isOurs) return void manual.push(relative(root, file))
                const mark = _write(file, text)
                checked++
                if (mark) written.push(`${mark} ${relative(root, file)}`)
        }
        for (const pkg of found) {
                const group = relative(join(root, 'packages'), pkg.dir).split('/').slice(0, 2).join('/')
                const isStub = _isPlaceholder(pkg.entry)
                const row = groups.get(group) ?? { impl: 0, stub: 0 }
                const exports = pkg.name === main ? { '.': _entryOf(pkg.dir), ...Object.fromEntries(subpaths.map((sub) => [`./${sub}`, `./src/${sub}.ts`])) } : _entryOf(pkg.dir)
                const paths = Object.fromEntries([..._closure(byName, pkg.deps)].map((name) => [name, [_relative(byName.get(name)!.entry, pkg.dir)]]))
                const source = join(pkg.dir, 'manifest.json')
                const hasManifest = existsSync(source)
                const manifest = hasManifest ? JSON.parse(readFileSync(source, 'utf8')) : {}
                groups.set(group, { impl: row.impl + Number(!isStub), stub: row.stub + Number(isStub) })
                apply(join(pkg.dir, 'package.json'), hasManifest || _isOwned(join(pkg.dir, 'package.json')), json({ name: pkg.name, type: 'module', exports, devDependencies: Object.fromEntries(pkg.deps.map((dep) => [dep, 'workspace:*'])), ...manifest }))
                apply(join(pkg.dir, 'tsconfig.json'), _isOwned(join(pkg.dir, 'tsconfig.json')), json({ extends: _relative(join(root, 'tsconfig.json'), pkg.dir), compilerOptions: { types: types.map((type) => (type.startsWith('.') ? _relative(join(root, type), pkg.dir) : type)), paths }, include: ['src'] }))
                if (isStub) apply(pkg.entry, true, `${pkg.deps.map((dep) => `import {} from '${dep}'\n`).join('')}export {}\n`)
                if (pkg.name === main) for (const sub of subpaths) apply(join(pkg.dir, `./src/${sub}.ts`), true, `export * from '${scope}/${sub.replaceAll('/', '-')}'\n`)
        }
        return _report(root, found, groups, written, manual, checked)
}

export { _closure as closure, _entryOf as entryOf, _isOwned as isOwned, _relative as relativeOf, _shareOf as shareOf }
