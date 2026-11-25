import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const _ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..')

const _SCOPE = '@ai-ax'

const _GROUPS = ['declarative', 'procedural']

const _SKIP = []

const _MAIN = 'ai-ax'

const _ALIAS = { [`${_SCOPE}/core`]: _MAIN }

const _SUBPATHS = ['client', 'server', 'hono', 'client/db', 'client/ui', 'server/ai', 'server/db', 'server/ui', 'test/ai', 'test/db', 'test/ui', 'share']

const _OWNED = { 'package.json': ['name', 'private', 'type', 'exports', 'dependencies'], 'tsconfig.json': ['extends', 'compilerOptions', 'include'] }

const _dirs = (dir) =>
        existsSync(dir)
                ? readdirSync(dir, { withFileTypes: true })
                          .filter((e) => e.isDirectory() && e.name !== 'node_modules')
                          .map((e) => join(dir, e.name))
                : []

const _children = (dir) => _dirs(join(dir, 'packages')).flatMap((sub) => (_GROUPS.includes(basename(sub)) ? _dirs(sub) : [sub]))

const _scan = (dir) => [dir, ..._children(dir).flatMap(_scan)]

const _isClash = (dir, name) => basename(dir) === 'procedural' && existsSync(join(dirname(dir), 'declarative', name))

const _nameOf = (dir) => {
        const parts = relative(join(_ROOT, 'packages'), dir).split('/')
        const pathOf = (i) => join(_ROOT, 'packages', ...parts.slice(0, i + 1))
        const isDropped = (part, i) => part === 'packages' || (_GROUPS.includes(part) && !_isClash(pathOf(i), parts[i + 1]))
        const name = `${_SCOPE}/${parts.filter((part, i) => !isDropped(part, i)).join('-')}`
        return _ALIAS[name] ?? name
}

const _shareOf = (dir) => {
        const parent = dirname(dir)
        const share = basename(parent) === 'declarative' ? join(dirname(parent), 'procedural', 'share') : join(parent, 'share')
        return share !== dir && existsSync(share) ? [share] : []
}

const _entryOf = (dir) => (basename(dirname(dir)) === 'declarative' ? './src/index.tsx' : './src/index.ts')

const _subName = (sub) => `${_SCOPE}/${sub.replaceAll('/', '-')}`

const _subFile = (sub) => `./src/${sub}.ts`

const _exportsOf = (pkg) => (pkg.name === _MAIN ? { '.': _entryOf(pkg.dir), ...Object.fromEntries(_SUBPATHS.map((sub) => [`./${sub}`, _subFile(sub)])) } : _entryOf(pkg.dir))

const _relative = (to, from) => {
        const path = relative(from, to)
        return path.startsWith('.') ? path : `./${path}`
}

const _isOwned = (file) => !existsSync(file) || Object.keys(JSON.parse(readFileSync(file, 'utf8'))).every((key) => _OWNED[basename(file)].includes(key))

const _closure = (byName, deps, seen = new Set()) => {
        for (const name of deps.filter((dep) => byName.has(dep) && !seen.has(dep))) _closure(byName, byName.get(name).deps, seen.add(name))
        return seen
}

const _write = (file, text) => {
        const next = Buffer.from(text)
        const isNew = !existsSync(file)
        if (!isNew && next.equals(readFileSync(file))) return
        writeFileSync(file, next)
        return isNew ? '+' : '~'
}

const _writeJson = (file, json) => _write(file, JSON.stringify(json, null, 8) + '\n')

const _PLACEHOLDER = /^(import \{\} from '[^']+'\n)*export \{\}\n$/

const _isPlaceholder = (file) => !existsSync(file) || readFileSync(file, 'utf8').trim() === '' || _PLACEHOLDER.test(readFileSync(file, 'utf8'))

const _writeEntry = (pkg) => {
        mkdirSync(dirname(pkg.entry), { recursive: true })
        return _write(pkg.entry, `${pkg.deps.map((dep) => `import {} from '${dep}'\n`).join('')}export {}\n`)
}

const _writeSub = (pkg, sub) => {
        const file = join(pkg.dir, _subFile(sub))
        mkdirSync(dirname(file), { recursive: true })
        return _write(file, `export * from '${_subName(sub)}'\n`)
}

const _isColor = process.stdout.isTTY && !process.env.NO_COLOR

const _paint = (code, text) => (_isColor ? `\x1b[${code}m${text}\x1b[0m` : text)

const _BAR = 20

const _bar = (done, total) => {
        const fill = Math.round((done / total) * _BAR)
        return `${_paint(32, '█'.repeat(fill))}${_paint(2, '░'.repeat(_BAR - fill))} ${String(Math.round((done / total) * 100)).padStart(3)}%`
}

const _LIMIT = 20

const _list = (title, items) => (items.length ? ['', `  ${title}`, ...items.slice(0, _LIMIT).map((item) => `    ${item}`), ...(items.length > _LIMIT ? [_paint(2, `    … 他 ${items.length - _LIMIT} file`)] : [])] : [])

const _groupOf = (dir) => relative(join(_ROOT, 'packages'), dir).split('/').slice(0, 2).join('/')

const _report = (packages, groups, written, manual, checked) => {
        const rows = [...groups, ['total', [...groups.values()].reduce((sum, row) => ({ impl: sum.impl + row.impl, stub: sum.stub + row.stub }), { impl: 0, stub: 0 })]]
        const width = Math.max(...rows.map(([name]) => name.length))
        const cell = (value) => String(value).padStart(5)
        const line = ([name, { impl, stub }]) => `  ${name.padEnd(width)} ${cell(impl + stub)} ${cell(impl)} ${cell(stub)}  ${_bar(impl, impl + stub)}`
        const mark = (item) => _paint(item[0] === '+' ? 32 : 33, item)
        const summary = `pkg: ${packages.length} package / 書き込み ${written.length} file / 変更なし ${checked - written.length} file`
        const header = _paint(2, `  ${'package'.padEnd(width)} ${cell('total')} ${cell('impl')} ${cell('stub')}  実装済みの割合`)
        const rule = _paint(2, `  ${'-'.repeat(width + 18)}`)
        const changes = _list('書き込んだ file (+ 作成 / ~ 更新)', written.map(mark))
        const kept = _list('手書きのまま残した file', manual)
        return [summary, '', header, ...rows.slice(0, -1).map(line), rule, line(rows.at(-1)), ...changes, ...kept, ''].join('\n')
}

export const scanPackages = () => {
        const dirs = _children(_ROOT)
                .filter((dir) => !_SKIP.includes(basename(dir)))
                .flatMap(_scan)
        const subsOf = (dir) => (_nameOf(dir) === _MAIN ? _SUBPATHS.map(_subName) : [])
        return dirs.map((dir) => ({ dir, name: _nameOf(dir), entry: join(dir, _entryOf(dir)), deps: [...new Set([...[..._shareOf(dir), ..._children(dir)].map(_nameOf), ...subsOf(dir)])] }))
}

const _isMain = process.argv[1] === fileURLToPath(import.meta.url)

if (_isMain) {
        const packages = scanPackages()
        const byName = new Map(packages.map((pkg) => [pkg.name, pkg]))
        const root = JSON.parse(readFileSync(join(_ROOT, 'tsconfig.json'), 'utf8'))
        const typesOf = (dir) => (root.compilerOptions.types ?? []).map((type) => (type.startsWith('.') ? _relative(join(_ROOT, type), dir) : type))
        const pathsOf = (pkg) => Object.fromEntries([..._closure(byName, pkg.deps)].map((name) => [name, [_relative(byName.get(name).entry, pkg.dir)]]))
        const written = []
        const manual = []
        const groups = new Map()
        let checked = 0
        const apply = (file, isOurs, write) => {
                if (!isOurs) return manual.push(relative(_ROOT, file))
                checked++
                const mark = write()
                if (mark) written.push(`${mark} ${relative(_ROOT, file)}`)
        }
        for (const pkg of packages) {
                const json = join(pkg.dir, 'package.json')
                const config = join(pkg.dir, 'tsconfig.json')
                const isStub = _isPlaceholder(pkg.entry)
                const row = groups.get(_groupOf(pkg.dir)) ?? { impl: 0, stub: 0 }
                groups.set(_groupOf(pkg.dir), { impl: row.impl + (isStub ? 0 : 1), stub: row.stub + (isStub ? 1 : 0) })
                apply(json, _isOwned(json), () => _writeJson(json, { name: pkg.name, private: true, type: 'module', exports: _exportsOf(pkg), dependencies: Object.fromEntries(pkg.deps.map((dep) => [dep, 'workspace:*'])) }))
                apply(config, _isOwned(config), () => _writeJson(config, { extends: _relative(join(_ROOT, 'tsconfig.json'), pkg.dir), compilerOptions: { types: typesOf(pkg.dir), paths: pathsOf(pkg) }, include: ['src'] }))
                if (isStub) apply(pkg.entry, true, () => _writeEntry(pkg))
                if (pkg.name === _MAIN) for (const sub of _SUBPATHS) apply(join(pkg.dir, _subFile(sub)), true, () => _writeSub(pkg, sub))
        }
        process.stdout.write(_report(packages, groups, written, manual, checked))
}
