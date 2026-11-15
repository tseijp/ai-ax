import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const _ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')

const _SCOPE = '@ai-ax'

const _GROUPS = ['declarative', 'procedural']

const _SKIP = ['_core']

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
        return `${_SCOPE}/${parts.filter((part, i) => !isDropped(part, i)).join('-')}`
}

const _shareOf = (dir) => {
        const parent = dirname(dir)
        const share = basename(parent) === 'declarative' ? join(dirname(parent), 'procedural', 'share') : join(parent, 'share')
        return share !== dir && existsSync(share) ? [share] : []
}

const _entryOf = (dir) => (basename(dirname(dir)) === 'declarative' ? './src/index.tsx' : './src/index.ts')

const _relative = (to, from) => {
        const path = relative(from, to)
        return path.startsWith('.') ? path : `./${path}`
}

const _isOwned = (file) => !existsSync(file) || Object.keys(JSON.parse(readFileSync(file, 'utf8'))).every((key) => _OWNED[basename(file)].includes(key))

const _closure = (byName, deps, seen = new Set()) => {
        for (const name of deps.filter((dep) => byName.has(dep) && !seen.has(dep))) _closure(byName, byName.get(name).deps, seen.add(name))
        return seen
}

const _writeJson = (file, json) => writeFileSync(file, JSON.stringify(json, null, 8) + '\n')

const _PLACEHOLDER = /^(import \{\} from '[^']+'\n)*export \{\}\n$/

const _isPlaceholder = (file) => !existsSync(file) || readFileSync(file, 'utf8').trim() === '' || _PLACEHOLDER.test(readFileSync(file, 'utf8'))

const _writeEntry = (pkg) => {
        mkdirSync(dirname(pkg.entry), { recursive: true })
        writeFileSync(pkg.entry, `${pkg.deps.map((dep) => `import {} from '${dep}'\n`).join('')}export {}\n`)
}

export const scanPackages = () => {
        const dirs = _children(_ROOT)
                .filter((dir) => !_SKIP.includes(basename(dir)))
                .flatMap(_scan)
        return dirs.map((dir) => ({ dir, name: _nameOf(dir), entry: join(dir, _entryOf(dir)), deps: [..._shareOf(dir), ..._children(dir)].map(_nameOf) }))
}

const _isMain = process.argv[1] === fileURLToPath(import.meta.url)

if (_isMain) {
        const packages = scanPackages()
        const byName = new Map(packages.map((pkg) => [pkg.name, pkg]))
        const root = JSON.parse(readFileSync(join(_ROOT, 'tsconfig.json'), 'utf8'))
        const typesOf = (dir) => (root.compilerOptions.types ?? []).map((type) => (type.startsWith('.') ? _relative(join(_ROOT, type), dir) : type))
        const pathsOf = (pkg) => Object.fromEntries([..._closure(byName, pkg.deps)].map((name) => [name, [_relative(byName.get(name).entry, pkg.dir)]]))
        const kept = []
        for (const pkg of packages) {
                const json = join(pkg.dir, 'package.json')
                const config = join(pkg.dir, 'tsconfig.json')
                if (_isOwned(json)) _writeJson(json, { name: pkg.name, private: true, type: 'module', exports: _entryOf(pkg.dir), dependencies: Object.fromEntries(pkg.deps.map((dep) => [dep, 'workspace:*'])) })
                if (_isOwned(config)) _writeJson(config, { extends: _relative(join(_ROOT, 'tsconfig.json'), pkg.dir), compilerOptions: { types: typesOf(pkg.dir), paths: pathsOf(pkg) }, include: ['src'] })
                if (_isPlaceholder(pkg.entry)) _writeEntry(pkg)
                if (!_isOwned(json) || !_isOwned(config) || !_isPlaceholder(pkg.entry)) kept.push(relative(_ROOT, pkg.dir))
        }
        process.stdout.write(`${packages.length} package の package.json と tsconfig.json と src/index.ts を書きました。既存の file を残した directory: ${kept.join(', ') || 'なし'}\n`)
}
