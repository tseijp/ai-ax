import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { shape } from '@ai-ax/chore-docs'
import { gate } from './gate.ts'
import type { Made } from './gate.ts'

export interface Project {
        root: string
        scope: string
        main: string
        subpaths: string[]
        isCheck?: boolean
        notes?: [title: string, items: string[]][]
}

export interface Synced {
        text: string
        written: string[]
        errors: string[]
        parts: Made[]
}

const _OWNED: Record<string, string[]> = { 'package.json': ['name', 'private', 'type', 'exports', 'imports', 'dependencies', 'devDependencies'], 'tsconfig.json': ['extends', 'compilerOptions', 'include'] }

const _CORE = 'declarative/core/package.json'

const _PLACEHOLDER = /^(import \{\} from '[^']+'\n)*export \{\}\n$/

const _BAR = 40

const _LIMIT = 20

const _isColor = process.stdout.isTTY && !process.env.NO_COLOR

const _paint = (code: number, text: string) => (_isColor ? `\x1b[${code}m${text}\x1b[0m` : text)

const _list = (title: string, items: string[]) => (items.length ? ['', `  ${title}`, ...items.slice(0, _LIMIT).map((item) => `    ${item}`), ...(items.length > _LIMIT ? [_paint(2, `    … 他 ${items.length - _LIMIT} file`)] : [])] : [])

const _groupOf = (item: string) => item.slice(2).split('/').slice(1, 3).join('/')

const _stat = (title: string, written: string[]) => {
        const groups = [...new Set(written.map(_groupOf))]
        const names = [...new Set(written.map((item) => basename(item)))]
        const count = (isHit: (item: string) => boolean) => written.filter(isHit).length
        const most = Math.max(_BAR, ...groups.map((group) => count((item) => _groupOf(item) === group)))
        const width = Math.max(...groups.map((group) => group.length))
        const bar = (group: string, mark: string, code: number) => _paint(code, mark.repeat(Math.ceil((count((item) => item[0] === mark && _groupOf(item) === group) / most) * _BAR)))
        const line = (group: string) => `    ${group.padEnd(width)} ${String(count((item) => _groupOf(item) === group)).padStart(4)} ${bar(group, '+', 32)}${bar(group, '~', 33)}`
        return ['', `  ${title}`, ...groups.map(line), _paint(2, `    ${names.map((name) => `${name} ${count((item) => basename(item) === name)}`).join(' / ')}`)]
}

const _WIDE = { files: '1 つの src の file', uses: '1 file が使う file', depth: 'depth', edges: 'package の edge' }

const _widest = (parts: Made[]) => {
        const top = (key: string) => parts.reduce((top, it) => (it.counts[key] > top.counts[key] ? it : top))
        return `  最大: ${Object.entries(_WIDE).map(([key, name]) => `${name} ${top(key).counts[key]} (${top(key).name})`).join(' / ')}`
}

const _isOwned = (file: string) => !existsSync(file) || Object.keys(JSON.parse(readFileSync(file, 'utf8'))).every((key) => _OWNED[basename(file)].includes(key))

const _merged = (dir: string, text: string) => {
        const source = join(dir, 'manifest.json')
        return existsSync(source) ? `${JSON.stringify({ ...JSON.parse(text), ...JSON.parse(readFileSync(source, 'utf8')) }, null, 8)}\n` : text
}

const _isPlaceholder = (file: string) => !existsSync(file) || readFileSync(file, 'utf8').trim() === '' || _PLACEHOLDER.test(readFileSync(file, 'utf8'))

const _write = (file: string, text: string, isCheck: boolean) => {
        const isNew = !existsSync(file)
        if (!isNew && Buffer.from(text).equals(readFileSync(file))) return ''
        if (isCheck) return isNew ? '+' : '~'
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, text)
        return isNew ? '+' : '~'
}

const _report = (isCheck: boolean, notes: [title: string, items: string[]][], parts: Made[], stubs: string[], written: string[], manual: string[], checked: number) => {
        const title = `${isCheck ? '書き込みが必要な' : '書き込んだ'} file (+ 作成 / ~ 更新)`
        const changes = written.length > _LIMIT ? _stat(title, written) : _list(title, written.map((item) => _paint(item[0] === '+' ? 32 : 33, item)))
        return [`pkg: ${parts.length} package / ${isCheck ? '書き込みが必要' : '書き込み'} ${written.length} file / 変更なし ${checked - written.length} file`, ...(parts.length ? [_widest(parts)] : []), ...changes, ..._list('手書きのまま残した file', manual), ..._list('中身が空の entry', stubs), ...notes.flatMap(([name, items]) => _list(name, items.map((item) => _paint(31, item)))), ''].join('\n')
}

export const synced = ({ root, scope, main, subpaths, isCheck = false, notes = [] }: Project): Synced => {
        const written: string[] = []
        const manual: string[] = []
        let checked = 0
        const _apply = (path: string, text: string) => {
                const _mark = _write(join(root, path), text, isCheck)
                checked++
                if (_mark) written.push(`${_mark} ${path}`)
        }
        if (main) for (const sub of subpaths) _apply(`packages/declarative/core/src/${sub}.ts`, `export * from '${scope}/${sub.replaceAll('/', '-')}'\n`)
        const { parts, errors, own: _own } = gate(root, scope, main)
        const _stubs = parts.filter((it) => !it.isRust && _isPlaceholder(join(root, it.entry)))
        for (const { at, files } of parts) {
                for (const [name, text] of files) {
                        const _isKept = Object.hasOwn(_OWNED, name) && !_isOwned(join(root, at, name)) && !existsSync(join(root, at, 'manifest.json'))
                        if (_isKept) manual.push(`${at}/${name}`)
                        if (!_isKept) _apply(`${at}/${name}`, name === 'package.json' ? _merged(join(root, at), text) : text)
                }
        }
        for (const { entry, deps } of _stubs) _apply(entry, `${deps.map((dep) => `import {} from '${dep}'\n`).join('')}export {}\n`)
        if (_own) _apply('Cargo.toml', _own)
        const said: [string, string[]][] = [['規則の違反', errors], ...notes]
        return { text: _report(isCheck, said, parts, _stubs.map((it) => it.entry), written, manual, checked), written, errors, parts }
}

export const sync = (project: Project): string => {
        const { text, errors } = synced(project)
        if (errors.length) process.exitCode = 1
        return text
}

// @NOTE 違反の message と package ごとの計測値。docs の側で命令の file と 1 行ずつ対応させるためにも使う
export const measure = (scope: string, root: string) => {
        const { parts, errors } = gate(dirname(root), scope, existsSync(join(root, _CORE)) ? JSON.parse(readFileSync(join(root, _CORE), 'utf8')).name : '')
        return { errors, parts: parts.filter((it) => it.counts.lines) }
}

export const structure = (scope: string, root: string, half = '') => {
        const { parts, errors } = measure(scope, root)
        return shape(parts, errors, half)
}
