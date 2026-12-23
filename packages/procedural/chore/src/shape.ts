import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { amounts, areas, sum } from './amount.ts'
import { crates } from './crate.ts'
import { fence, table, tree } from './md.ts'
import { packs } from './pack.ts'
import type { Crate } from './crate.ts'

interface Unit {
        at: string
        ts?: Crate
        rs?: Crate
}

const _EDGES = 3

const _LINES = 130

const _BAR = 25

const _TOP = 10

const _FROM = /^(?:import|export|\}) ?(?:[^'"\n]* from )?'([^']+)'/gm

const _outer = ({ dir, externals }: Crate) => {
        const names = readdirSync(join(dir, 'src'), { recursive: true }).map(String).filter((name) => /\.tsx?$/.test(name))
        const said = names.flatMap((name) => [...readFileSync(join(dir, 'src', name), 'utf8').matchAll(_FROM)].map((it) => it[1]))
        return externals.filter((name) => said.some((it) => it === name || it.startsWith(`${name}/`)))
}

const _units = (found: Crate[], built: Crate[], root: string): Unit[] => {
        const at = (it: Crate) => relative(root, it.dir)
        const made: Record<string, Unit> = {}
        found.forEach((it) => (made[at(it)] = { at: at(it), ts: it }))
        built.forEach((it) => (made[at(it)] = { ...made[at(it)], at: at(it), rs: it }))
        return Object.values(made)
}

const _pathOf = (at: string) => at.split(sep).filter((name) => !['packages', 'declarative', 'procedural'].includes(name))

const _nodesOf = (units: Unit[]) => {
        const nodes: Record<string, string[]> = { '': [] }
        const add = (parts: string[]) => {
                const key = parts.join('/')
                if (nodes[key]) return
                nodes[key] = []
                add(parts.slice(0, -1))
                nodes[parts.slice(0, -1).join('/')].push(key)
        }
        units.forEach((it) => add(_pathOf(it.at)))
        return nodes
}

const _labelOf = (units: Unit[], key: string) => {
        const name = key.split('/').at(-1)
        const found = units.filter((it) => _pathOf(it.at).join('/') === key)
        const each = ({ ts, rs }: Unit) => {
                const { kind, role } = (ts ?? rs) as Crate
                const lines = sum([ts, rs], 'lines')
                const outer = ts ? _outer(ts) : []
                return [`${kind[0]}/${role[0]}`, ...(ts ? [`ts ${ts.lines}`] : []), ...(rs ? [`rs ${rs.lines}`] : []), '▇'.repeat(Math.ceil(lines / _BAR)), ...(outer.length ? [`← ${outer.join(' ')}`] : [])].join('  ')
        }
        return found.length ? `${name}  ${found.map(each).join('  |  ')}` : `${name}`
}

const _isKin = (it: Crate, name: string) => {
        const owner = name.endsWith('-share') ? name.slice(0, -'-share'.length) : name.replace(/-[^-]+$/, '')
        return owner === it.name || name.endsWith('/share') || (name.endsWith('-share') && it.name.startsWith(owner))
}

const _loops = (rows: Crate[]) => {
        const next = Object.fromEntries(rows.map((it) => [it.name, it.imports]))
        const done = new Set<string>()
        const walk = (name: string, path: string[]): string[] => {
                if (path.includes(name)) return [[...path.slice(path.indexOf(name)), name].join(' -> ')]
                if (done.has(name)) return []
                const found = (next[name] ?? []).flatMap((it) => walk(it, [...path, name]))
                done.add(name)
                return found
        }
        return rows.flatMap((it) => walk(it.name, []))
}

export const strays = (rows: Crate[]) => rows.flatMap((it) => it.imports.filter((name) => !_isKin(it, name)).map((name) => `${it.name} -> ${name}`))

export const structure = (scope: string, root: string) => {
        const found = packs(scope, root) as Crate[]
        const built = crates(scope, root)
        const units = _units(found, built, root)
        const nodes = _nodesOf(units)
        const both: [string, Crate[]][] = [['ts', found], ['rs', built]]
        const each = (job: (rows: Crate[]) => string[]) => fence(both.flatMap(([kind, rows]) => job(rows).map((text) => `${kind}  ${text}`)))
        const isChild = (it: Crate, name: string) => name.startsWith(`${it.name}-`) && !name.endsWith('share')
        const users = (rows: Crate[], name: string) => rows.filter((it) => it.imports.includes(name)).length
        const used = [...new Set([...found, ...built].flatMap((it) => it.imports))].map((name): [string, number, number] => [name, users(found, name), users(built, name)])
        return [
                '## 木',
                '`名前  kind/role  ts と rs の行数  ← 外部の package`。kind は d = declarative、p = procedural。role は c = compiler、e = executor、o = その他。▇ 1 つが 25 行。ts は package.json、rs は Cargo.toml を持つ package。同じ名前が declarative と procedural の両方にあるものは | で並べる。',
                fence(tree(nodes[''], (key: string) => nodes[key], (key: string) => _labelOf(units, key))),
                '## 行数と分岐',
                table(['kind', 'role', 'ts の package', 'ts の行', 'ts の分岐 (if と ?:)', 'rs の package', 'rs の行', 'rs の分岐 (if と match)'], amounts(found, built)),
                table(['area', 'ts の package', 'rs の package', 'declarative の行', 'procedural の行', 'compiler の行', 'executor の行'], areas(found, built)),
                '## import される本数の上位',
                table(['package', 'ts から', 'rs から'], used.sort((a, b) => b[1] + b[2] - a[1] - a[2] || (a[0] < b[0] ? -1 : 1)).slice(0, _TOP)),
                '## 子への import が 3 本を超える package',
                each((rows) => rows.filter((it) => it.imports.filter((name) => isChild(it, name)).length > _EDGES).map((it) => it.name)),
                '## 130 行を超える file を持つ package',
                each((rows) => rows.filter((it) => it.longest > _LINES).map((it) => `${it.name} ${it.longest}`)),
                '## 木の外へ向かう import',
                each(strays),
                '## 循環',
                each(_loops),
        ]
}
