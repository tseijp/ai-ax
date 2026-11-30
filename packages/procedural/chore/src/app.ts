import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { nameOf } from './pack.ts'
import { scan, shareOf, synced } from './pkg.ts'

export interface App {
        root: string
        isCheck: boolean
}

const IMPORT = /^(?:import|export)\s+(type\s+)?[^'"]*?from\s+['"]([^'"]+)['"]/gm

const _parentOf = (dir: string) => (basename(dirname(dirname(dir))) === 'packages' ? [dirname(dirname(dirname(dir)))] : [])

const _sharesOf = (dir: string): string[] => [...shareOf(dir), ..._parentOf(dir).flatMap(_sharesOf)]

const _files = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? _files(join(dir, entry.name)) : /\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : [])) : [])

const _found = (file: string) => [...readFileSync(file, 'utf8').matchAll(IMPORT)]

const _packageOf = (spec: string) => spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/')

export const syncApp = ({ root, isCheck }: App): [text: string, code: number] => {
        const base = join(root, 'packages')
        const app = join(root, 'src')
        const scope = `@${basename(root)}`
        const project = { root, scope, main: '', subpaths: [], isCheck }
        const packages = scan(project)
        const isBare = (spec: string) => !spec.startsWith('.') && !spec.startsWith('/') && !/^[\w-]+:/.test(spec) && !spec.startsWith(`${scope}/`)
        const specsOf = (dir: string) => _files(dir).flatMap((file) => _found(file).map((match) => match[2]))
        const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
        const versions: Record<string, string> = { ...manifest.devDependencies, ...manifest.dependencies }
        const breaks = (src: string, allowed: string[], isOut: (path: string) => boolean) => _files(src).flatMap((file) => _found(file).filter((match) => !match[1]).map((match) => match[2]).filter((spec) => (spec.startsWith(`${scope}/`) ? !allowed.includes(_packageOf(spec)) : spec.startsWith('.') && isOut(resolve(dirname(file), spec)))).map((spec) => `${relative(root, file)} -> ${spec}`))
        const tops = packages.filter((pkg) => dirname(dirname(pkg.dir)) === base).map((pkg) => pkg.name)
        const used = [...new Set(specsOf(app).filter((spec) => spec.startsWith(`${scope}/`)).map(_packageOf))].filter((name) => tops.includes(name))
        const kept = Object.entries(manifest.dependencies ?? {}).filter(([name]) => !name.startsWith(`${scope}/`))
        const current = Object.entries(manifest.dependencies ?? {}).filter(([name]) => name.startsWith(`${scope}/`))
        const isSame = current.length === used.length && current.every(([name, version]) => used.includes(name) && version === 'workspace:*')
        const next = { ...manifest, dependencies: Object.fromEntries([...kept, ...used.map((name): [string, any] => [name, 'workspace:*'])].sort(([a], [b]) => (a < b ? -1 : 1))) }
        const broken = [...packages.flatMap((pkg) => breaks(join(pkg.dir, 'src'), [...pkg.deps, ..._sharesOf(pkg.dir).map((dir) => nameOf(scope, base, dir))], (path) => !path.startsWith(`${pkg.dir}/`))), ...breaks(app, tops, (path) => path.startsWith(`${base}/`))]
        const unknown = packages.flatMap((pkg) => [...new Set(specsOf(join(pkg.dir, 'src')).filter(isBare).map(_packageOf))].sort().filter((name) => !versions[name]).map((name) => `${relative(root, pkg.dir)} -> ${name}`))
        const found = synced({ ...project, notes: [['root の package.json の link が古い', isSame ? [] : ['package.json']], ['許可されていない import', broken], ['root の package.json にない dependency', unknown]] })
        if (!isSame && !isCheck) writeFileSync(join(root, 'package.json'), `${JSON.stringify(next, null, 8)}\n`)
        return [found.text, Number(broken.length + unknown.length + (isCheck ? found.written.length + Number(!isSame) : 0) > 0)]
}
