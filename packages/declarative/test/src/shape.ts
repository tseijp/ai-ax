import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

interface Pack {
        name: string
        dir: string
        kind: string
        role: string
        lines: number
        longest: number
        branches: number
        imports: string[]
        children: string[]
}

const LIMITS = { edges: 3, lines: 130 }

const KINDS = ['declarative', 'procedural']

const SKIP = ['packages', ...KINDS]

const count = (text: string, mark: RegExp) => (text.match(mark) ?? []).length

const files = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(join(dir, entry.name)) : /\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : [])) : [])

const kidsOf = (dir: string): string[] => {
        const base = join(dir, 'packages')
        if (!existsSync(base)) return []
        return readdirSync(base).flatMap((name) => (KINDS.includes(name) ? readdirSync(join(base, name)).map((child) => join(base, name, child)) : [join(base, name)]))
}

const nameOf = (scope: string, root: string, dir: string) => `${scope}/${relative(root, dir).split('/').filter((part) => !SKIP.includes(part)).join('-')}`

const scan = (scope: string, root: string, dir: string, found: Pack[] = []): Pack[] => {
        const texts = files(join(dir, 'src')).map((file) => readFileSync(file, 'utf8'))
        const parts = relative(root, dir).split('/')
        const text = texts.join('\n')
        const role = parts.includes('executer') ? 'executer' : parts.includes('compiler') ? 'compiler' : 'other'
        const imports = [...text.matchAll(/from '([^']+)'/g)].map((match) => match[1]).filter((spec) => spec.startsWith(`${scope}/`))
        if (texts.length) found.push({ name: nameOf(scope, root, dir), dir, kind: parts[parts.length - 2] === 'procedural' ? 'procedural' : 'declarative', role, lines: count(text, /\n/g) + texts.length, longest: Math.max(...texts.map((one) => count(one, /\n/g) + 1)), branches: count(text, /\bif \(/g) + count(text, / \? /g), imports, children: kidsOf(dir).map((kid) => nameOf(scope, root, kid)) })
        kidsOf(dir).forEach((kid) => scan(scope, root, kid, found))
        return found
}

const isAllowed = (pack: Pack, packs: Pack[], spec: string) => {
        const target = packs.find((found) => found.name === spec.split('/').slice(0, 2).join('/'))
        const isShare = !!target && target.kind === 'procedural' && pack.dir.startsWith(`${resolve(target.dir, '../../..')}/`)
        return !target || pack.children.includes(target.name) || isShare
}

export const shape = (scope: string, root: string): string[] => {
        const packs = existsSync(root) ? readdirSync(root).flatMap((kind) => readdirSync(join(root, kind)).flatMap((child) => scan(scope, root, join(root, kind, child)))) : []
        const sum = (isHit: (pack: Pack) => boolean, of: (pack: Pack) => number) => packs.filter(isHit).reduce((total, pack) => total + of(pack), 0)
        const edges = packs.filter((pack) => pack.children.filter((kid) => pack.imports.includes(kid) && !kid.endsWith('-share')).length > LIMITS.edges)
        const strays = packs.flatMap((pack) => pack.imports.filter((spec) => !isAllowed(pack, packs, spec)).map((spec) => `${pack.name} -> ${spec}`))
        const longs = packs.filter((pack) => pack.longest > LIMITS.lines)
        const [executer, compiler] = ['executer', 'compiler'].map((role) => sum((pack) => pack.role === role && pack.kind === 'declarative', (pack) => pack.branches))
        return [
                `${executer > compiler ? 'NG' : 'ok'} ${scope} packages ${packs.length} | branches (if + ?:) in declarative executer ${executer} / compiler ${compiler}`,
                `   lines declarative ${sum((pack) => pack.kind === 'declarative', (pack) => pack.lines)} procedural ${sum((pack) => pack.kind === 'procedural', (pack) => pack.lines)} | compiler ${sum((pack) => pack.role === 'compiler', (pack) => pack.lines)} executer ${sum((pack) => pack.role === 'executer', (pack) => pack.lines)}`,
                ...edges.map((pack) => `   edges > ${LIMITS.edges}: ${pack.name}`),
                ...strays.map((stray) => `   import outside the tree rule: ${stray}`),
                ...longs.map((pack) => `   file > ${LIMITS.lines} lines: ${pack.name} (${pack.longest})`),
        ]
}
