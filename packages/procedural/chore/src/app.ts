import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { KINDS, dirsOf, nameOf } from './pack.ts'
import { closure, entryOf, isOwned, relativeOf, shareOf } from './pkg.ts'

export interface App {
        root: string
        isCheck: boolean
}

const IMPORT = /^(?:import|export)\s+(type\s+)?[^'"]*?from\s+['"]([^'"]+)['"]/gm

const _grouped = (dir: string): string[] => dirsOf(dir).flatMap((sub) => (KINDS.includes(basename(sub)) ? dirsOf(sub) : []))

const _children = (dir: string) => _grouped(join(dir, 'packages'))

const _scan = (dir: string): string[] => [dir, ..._children(dir).flatMap(_scan)]

const _parentOf = (dir: string) => (basename(dirname(dirname(dir))) === 'packages' ? [dirname(dirname(dirname(dir)))] : [])

const _sharesOf = (dir: string): string[] => [...shareOf(dir), ..._parentOf(dir).flatMap(_sharesOf)]

const _subsOf = (dir: string) => (existsSync(join(dir, 'src')) ? readdirSync(join(dir, 'src'), { withFileTypes: true }).filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name) && !/^index\.tsx?$/.test(entry.name)).map((entry) => entry.name).sort() : [])

const _exportsOf = (dir: string) => (_subsOf(dir).length ? { '.': entryOf(dir), ...Object.fromEntries(_subsOf(dir).map((name) => [`./${name.replace(/\.tsx?$/, '')}`, `./src/${name}`])) } : entryOf(dir))

const _files = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? _files(join(dir, entry.name)) : /\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : [])) : [])

const _found = (file: string) => [...readFileSync(file, 'utf8').matchAll(IMPORT)]

const _packageOf = (spec: string) => spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/')

export const syncApp = ({ root, isCheck }: App): [text: string, code: number] => {
        const base = join(root, 'packages')
        const app = join(root, 'src')
        const scope = `@${basename(root)}`
        const named = (dir: string) => nameOf(scope, base, dir)
        const isBare = (spec: string) => !spec.startsWith('.') && !spec.startsWith('/') && !/^[\w-]+:/.test(spec) && !spec.startsWith(`${scope}/`)
        const specsOf = (dir: string) => _files(dir).flatMap((file) => _found(file).map((match) => match[2]))
        const packages = _grouped(base).flatMap(_scan).map((dir) => ({ dir, name: named(dir), entry: join(dir, entryOf(dir)), deps: [...shareOf(dir), ..._children(dir)].map(named), shares: _sharesOf(dir).map(named) }))
        const byName = new Map(packages.map((pkg) => [pkg.name, pkg]))
        const options = JSON.parse(readFileSync(join(root, 'tsconfig.json'), 'utf8')).compilerOptions ?? {}
        const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
        const versions: Record<string, string> = { ...manifest.devDependencies, ...manifest.dependencies }
        const externals = new Map(packages.map((pkg) => [pkg.name, [...new Set(specsOf(join(pkg.dir, 'src')).filter(isBare).map(_packageOf))].sort()]))
        const rootBase = join(root, options.baseUrl ?? '.')
        const baseOf = (dir: string) => (options.baseUrl === undefined ? dir : rootBase)
        const inherited = (dir: string) => Object.fromEntries(Object.entries<string[]>(options.paths ?? {}).map(([key, list]) => [key, list.map((path) => relativeOf(resolve(rootBase, path), baseOf(dir)))]))
        const write = (file: string, json: any) => {
                const next = Buffer.from(`${JSON.stringify(json, null, 8)}\n`)
                const isNew = !existsSync(file)
                if (!isNew && next.equals(readFileSync(file))) return ''
                if (!isCheck) writeFileSync(file, next)
                return `${isNew ? '+' : '~'} ${relative(root, file)}`
        }
        const breaks = (src: string, allowed: string[], isOut: (path: string) => boolean) => _files(src).flatMap((file) => _found(file).filter((match) => !match[1]).map((match) => match[2]).filter((spec) => (spec.startsWith(`${scope}/`) ? !allowed.includes(_packageOf(spec)) : spec.startsWith('.') && isOut(resolve(dirname(file), spec)))).map((spec) => `${relative(root, file)} -> ${spec}`))
        const jobs = packages.flatMap((pkg): [string, any][] => [
                [join(pkg.dir, 'package.json'), { name: pkg.name, private: true, type: 'module', exports: _exportsOf(pkg.dir), dependencies: { ...Object.fromEntries([...new Set([...pkg.deps, ...pkg.shares])].map((dep) => [dep, 'workspace:*'])), ...Object.fromEntries(externals.get(pkg.name)!.filter((name) => versions[name]).map((name) => [name, versions[name]])) } }],
                [join(pkg.dir, 'tsconfig.json'), { extends: relativeOf(join(root, 'tsconfig.json'), pkg.dir), compilerOptions: { types: (options.types ?? []).map((type: string) => (type.startsWith('.') ? relativeOf(join(root, type), pkg.dir) : type)), paths: { ...inherited(pkg.dir), ...Object.fromEntries([...closure(byName as any, [...pkg.deps, ...pkg.shares])].map((name) => [name, [relativeOf(byName.get(name)!.entry, baseOf(pkg.dir))]])) } }, include: ['src'] }],
        ])
        const tops = _grouped(base).map(named)
        const used = [...new Set(specsOf(app).filter((spec) => spec.startsWith(`${scope}/`)).map(_packageOf))].filter((name) => tops.includes(name))
        const kept = Object.entries(manifest.dependencies ?? {}).filter(([name]) => !name.startsWith(`${scope}/`))
        const current = Object.entries(manifest.dependencies ?? {}).filter(([name]) => name.startsWith(`${scope}/`))
        const isSame = current.length === used.length && current.every(([name, version]) => used.includes(name) && version === 'workspace:*')
        const next = { ...manifest, dependencies: Object.fromEntries([...kept, ...used.map((name): [string, any] => [name, 'workspace:*'])].sort(([a], [b]) => (a < b ? -1 : 1))) }
        const written = [...jobs.filter(([file]) => isOwned(file)).map(([file, json]) => write(file, json)), isSame ? '' : write(join(root, 'package.json'), next)]
        const manual = jobs.filter(([file]) => !isOwned(file)).map(([file]) => relative(root, file))
        const missing = packages.filter((pkg) => !existsSync(pkg.entry)).map((pkg) => relative(root, pkg.entry))
        const broken = [...packages.flatMap((pkg) => breaks(join(pkg.dir, 'src'), [...pkg.deps, ...pkg.shares], (path) => !path.startsWith(`${pkg.dir}/`))), ...breaks(app, tops, (path) => path.startsWith(`${base}/`))]
        const unknown = packages.flatMap((pkg) => externals.get(pkg.name)!.filter((name) => !versions[name]).map((name) => `${relative(root, pkg.dir)} -> ${name}`))
        const lines = [`pkg: ${packages.length} package / ${isCheck ? '書き込みが必要' : '書き込み'} ${written.filter(Boolean).length} file / 変更なし ${written.filter((mark) => !mark).length} file`, ...written.filter(Boolean), ...manual.map((file) => `! 手書きのまま残した file: ${file}`), ...missing.map((file) => `! entry がない: ${file}`), ...broken.map((line) => `! 許可されていない import: ${line}`), ...unknown.map((line) => `! root の package.json にない dependency: ${line}`)]
        return [`${lines.join('\n')}\n`, Number(missing.length + broken.length + unknown.length + (isCheck ? written.filter(Boolean).length : 0) > 0)]
}
