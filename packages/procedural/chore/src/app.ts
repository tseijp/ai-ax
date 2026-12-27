import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { gate } from './gate.ts'
import { synced } from './pkg.ts'

export interface App {
        root: string
        isCheck: boolean
}

const _IMPORT = /^(?:import|export)\s+(type\s+)?[^'"]*?from\s+['"]([^'"]+)['"]/gm

const _files = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? _files(join(dir, entry.name)) : /\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : [])) : [])

const _found = (file: string) => [...readFileSync(file, 'utf8').matchAll(_IMPORT)]

const _packageOf = (spec: string) => spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/')

export const syncApp = ({ root, isCheck }: App): [text: string, code: number] => {
        const base = join(root, 'packages')
        const app = join(root, 'src')
        const scope = `@${basename(root)}`
        const project = { root, scope, main: '', subpaths: [], isCheck }
        const { parts, errors } = gate(root, scope, '')
        const isBare = (spec: string) => !spec.startsWith('.') && !spec.startsWith('/') && !/^[\w-]+:/.test(spec) && !spec.startsWith(`${scope}/`)
        const specsOf = (dir: string) => _files(dir).flatMap((file) => _found(file).map((match) => match[2]))
        const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
        const versions: Record<string, string> = { ...manifest.devDependencies, ...manifest.dependencies }
        const isOut = (file: string, spec: string) => (spec.startsWith('.') ? resolve(dirname(file), spec).startsWith(`${base}/`) : spec.startsWith(`${scope}/`) && !tops.includes(_packageOf(spec)))
        const tops = parts.filter((it) => dirname(dirname(it.at)) === 'packages').map((it) => it.name)
        const used = [...new Set(specsOf(app).filter((spec) => spec.startsWith(`${scope}/`)).map(_packageOf))].filter((name) => tops.includes(name))
        const kept = Object.entries(manifest.dependencies ?? {}).filter(([name]) => !name.startsWith(`${scope}/`))
        const current = Object.entries(manifest.dependencies ?? {}).filter(([name]) => name.startsWith(`${scope}/`))
        const isSame = current.length === used.length && current.every(([name, version]) => used.includes(name) && version === 'workspace:*')
        const next = { ...manifest, dependencies: Object.fromEntries([...kept, ...used.map((name): [string, any] => [name, 'workspace:*'])].sort(([a], [b]) => (a < b ? -1 : 1))) }
        const strays = _files(app).flatMap((file) => _found(file).filter((match) => !match[1] && isOut(file, match[2])).map((match) => `${relative(root, file)} -> ${match[2]}`))
        const broken = [...errors, ...strays]
        const unknown = parts.flatMap((it) => [...new Set(specsOf(join(root, it.at, 'src')).filter(isBare).map(_packageOf))].sort().filter((name) => !versions[name]).map((name) => `${it.at} -> ${name}`))
        const found = synced({ ...project, notes: [['root の package.json の link が古い', isSame ? [] : ['package.json']], ['app からの許可されていない import', strays], ['root の package.json にない dependency', unknown]] })
        if (!isSame && !isCheck) writeFileSync(join(root, 'package.json'), `${JSON.stringify(next, null, 8)}\n`)
        return [found.text, Number(broken.length + unknown.length + (isCheck ? found.written.length + Number(!isSame) : 0) > 0)]
}
