import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { childrenOf, nameOf, walk } from './pack.ts'

export interface Project {
        root: string
        scope: string
        main: string
        subpaths: string[]
        isCheck?: boolean
        notes?: [title: string, items: string[]][]
}

interface Found {
        dir: string
        name: string
        entry: string
        deps: string[]
}

const OWNED: Record<string, string[]> = { 'package.json': ['name', 'private', 'type', 'exports', 'dependencies', 'devDependencies'], 'tsconfig.json': ['extends', 'compilerOptions', 'include'] }

const PLACEHOLDER = /^(import \{\} from '[^']+'\n)*export \{\}\n$/

const BAR = 40

const LIMIT = 20

const _isColor = process.stdout.isTTY && !process.env.NO_COLOR

const _paint = (code: number, text: string) => (_isColor ? `\x1b[${code}m${text}\x1b[0m` : text)

const _list = (title: string, items: string[]) => (items.length ? ['', `  ${title}`, ...items.slice(0, LIMIT).map((item) => `    ${item}`), ...(items.length > LIMIT ? [_paint(2, `    … 他 ${items.length - LIMIT} file`)] : [])] : [])

const _groupOf = (item: string) => item.slice(2).split('/').slice(1, 3).join('/')

const _stat = (title: string, written: string[]) => {
        const groups = [...new Set(written.map(_groupOf))]
        const names = [...new Set(written.map((item) => basename(item)))]
        const count = (isHit: (item: string) => boolean) => written.filter(isHit).length
        const most = Math.max(BAR, ...groups.map((group) => count((item) => _groupOf(item) === group)))
        const width = Math.max(...groups.map((group) => group.length))
        const bar = (group: string, mark: string, code: number) => _paint(code, mark.repeat(Math.ceil((count((item) => item[0] === mark && _groupOf(item) === group) / most) * BAR)))
        const line = (group: string) => `    ${group.padEnd(width)} ${String(count((item) => _groupOf(item) === group)).padStart(4)} ${bar(group, '+', 32)}${bar(group, '~', 33)}`
        return ['', `  ${title}`, ...groups.map(line), _paint(2, `    ${names.map((name) => `${name} ${count((item) => basename(item) === name)}`).join(' / ')}`)]
}

const _entryOf = (dir: string) => (basename(dirname(dir)) === 'declarative' ? './src/index.tsx' : './src/index.ts')

const _relative = (to: string, from: string) => (relative(from, to).startsWith('.') ? relative(from, to) : `./${relative(from, to)}`)

const _isOwned = (file: string) => !existsSync(file) || Object.keys(JSON.parse(readFileSync(file, 'utf8'))).every((key) => OWNED[basename(file)].includes(key))

const _packed = (dir: string, name: string, exports: any, deps: string[]): [json: any, isOurs: boolean] => {
        const source = join(dir, 'manifest.json')
        const manifest = existsSync(source) ? JSON.parse(readFileSync(source, 'utf8')) : null
        return [{ name, type: 'module', exports, devDependencies: Object.fromEntries(deps.map((dep) => [dep, 'workspace:*'])), ...manifest }, !!manifest || _isOwned(join(dir, 'package.json'))]
}

const _isPlaceholder = (file: string) => !existsSync(file) || readFileSync(file, 'utf8').trim() === '' || PLACEHOLDER.test(readFileSync(file, 'utf8'))

const _shareOf = (dir: string) => {
        const share = basename(dirname(dir)) === 'declarative' ? join(dirname(dirname(dir)), 'procedural', 'share') : join(dirname(dir), 'share')
        return share !== dir && existsSync(share) ? [share] : []
}

const _closure = (byName: Map<string, Found>, deps: string[], seen = new Set<string>()): Set<string> => {
        for (const name of deps.filter((dep) => byName.has(dep) && !seen.has(dep))) _closure(byName, byName.get(name)!.deps, seen.add(name))
        return seen
}

const _write = (file: string, text: string, isCheck: boolean) => {
        const isNew = !existsSync(file)
        if (!isNew && Buffer.from(text).equals(readFileSync(file))) return ''
        if (isCheck) return isNew ? '+' : '~'
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, text)
        return isNew ? '+' : '~'
}

const _report = ({ isCheck = false, notes = [] }: Project, found: Found[], stubs: string[], written: string[], manual: string[], checked: number) => {
        const title = `${isCheck ? '書き込みが必要な' : '書き込んだ'} file (+ 作成 / ~ 更新)`
        const changes = written.length > LIMIT ? _stat(title, written) : _list(title, written.map((item) => _paint(item[0] === '+' ? 32 : 33, item)))
        return [`pkg: ${found.length} package / ${isCheck ? '書き込みが必要' : '書き込み'} ${written.length} file / 変更なし ${checked - written.length} file`, ...changes, ..._list('手書きのまま残した file', manual), ..._list('中身が空の entry', stubs), ...notes.flatMap(([name, items]) => _list(name, items.map((item) => _paint(31, item)))), ''].join('\n')
}

export const scan = ({ root, scope, main, subpaths }: Project): Found[] => {
        const named = (dir: string) => (nameOf(scope, join(root, 'packages'), dir) === `${scope}/core` && main ? main : nameOf(scope, join(root, 'packages'), dir))
        const subs = (dir: string) => (named(dir) === main ? subpaths.map((sub) => `${scope}/${sub.replaceAll('/', '-')}`) : [])
        return childrenOf(root).flatMap(walk).map((dir) => ({ dir, name: named(dir), entry: join(dir, _entryOf(dir)), deps: [...new Set([...[..._shareOf(dir), ...childrenOf(dir)].map(named), ...subs(dir)])] }))
}

export const synced = (project: Project): { text: string; written: string[] } => {
        const { root, scope, main, subpaths, isCheck = false } = project
        const found = scan(project)
        const byName = new Map(found.map((pkg) => [pkg.name, pkg]))
        const options = JSON.parse(readFileSync(join(root, 'tsconfig.json'), 'utf8')).compilerOptions ?? {}
        const types: string[] = options.types ?? []
        const written: string[] = []
        const manual: string[] = []
        const stubs = found.filter((pkg) => _isPlaceholder(pkg.entry)).map((pkg) => relative(root, pkg.entry))
        let checked = 0
        const json = (value: any) => `${JSON.stringify(value, null, 8)}\n`
        const baseOf = (dir: string) => (options.baseUrl === undefined ? dir : join(root, options.baseUrl))
        const inherited = (dir: string) => Object.entries<string[]>(options.paths ?? {}).map(([key, list]) => [key, list.map((path) => _relative(resolve(root, options.baseUrl ?? '.', path), baseOf(dir)))])
        const apply = (file: string, isOurs: boolean, text: string) => {
                if (!isOurs) return void manual.push(relative(root, file))
                const mark = _write(file, text, isCheck)
                checked++
                if (mark) written.push(`${mark} ${relative(root, file)}`)
        }
        for (const pkg of found) {
                const exports = pkg.name === main ? { '.': _entryOf(pkg.dir), ...Object.fromEntries(subpaths.map((sub) => [`./${sub}`, `./src/${sub}.ts`])) } : _entryOf(pkg.dir)
                const paths = Object.fromEntries([...inherited(pkg.dir), ...[..._closure(byName, pkg.deps)].map((name) => [name, [_relative(byName.get(name)!.entry, baseOf(pkg.dir))]])])
                const [packed, isOurs] = _packed(pkg.dir, pkg.name, exports, pkg.deps)
                apply(join(pkg.dir, 'package.json'), isOurs, json(packed))
                apply(join(pkg.dir, 'tsconfig.json'), _isOwned(join(pkg.dir, 'tsconfig.json')), json({ extends: _relative(join(root, 'tsconfig.json'), pkg.dir), compilerOptions: { types: types.map((type) => (type.startsWith('.') ? _relative(join(root, type), pkg.dir) : type)), paths }, include: ['src'] }))
                if (_isPlaceholder(pkg.entry)) apply(pkg.entry, true, `${pkg.deps.map((dep) => `import {} from '${dep}'\n`).join('')}export {}\n`)
                if (pkg.name === main) for (const sub of subpaths) apply(join(pkg.dir, `./src/${sub}.ts`), true, `export * from '${scope}/${sub.replaceAll('/', '-')}'\n`)
        }
        return { text: _report(project, found, stubs, written, manual, checked), written }
}

export const sync = (project: Project): string => synced(project).text

export { _closure as closure, _entryOf as entryOf, _isOwned as isOwned, _packed as packed, _relative as relativeOf, _shareOf as shareOf }
