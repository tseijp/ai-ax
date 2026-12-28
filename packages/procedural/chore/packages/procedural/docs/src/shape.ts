import { amounts, areas, kindOf, pathOf, roleOf } from './amount.ts'
import { fence, table, tree } from './md.ts'
import type { Made } from './amount.ts'

const _BAR = 25

const _TOP = 12

const _nodesOf = (parts: Made[]) => {
        const nodes: Record<string, string[]> = { '': [] }
        const add = (names: string[]) => {
                const key = names.join('/')
                if (nodes[key]) return
                nodes[key] = []
                add(names.slice(0, -1))
                nodes[names.slice(0, -1).join('/')].push(key)
        }
        parts.forEach((it) => add(pathOf(it)))
        return nodes
}

const _labelOf = (parts: Made[], key: string) => {
        const name = key.split('/').at(-1)
        const each = (it: Made) => {
                const { counts, isRust, outer } = it
                const bar = '▇'.repeat(Math.ceil(counts.lines / _BAR))
                return [`${kindOf(it)[0]}/${roleOf(it)[0]}`, `${isRust ? 'rs' : 'ts'} ${counts.lines}`, bar, ...(outer.length ? [`← ${outer.join(' ')}`] : [])].join('  ')
        }
        return [name, parts.filter((it) => pathOf(it).join('/') === key).map(each).join('  |  ')].filter(Boolean).join('  ')
}

const _wide = (parts: Made[]) => {
        const rows = parts.map(({ name, counts }) => [name, ...['files', 'uses', 'users', 'depth', 'edges'].map((key) => counts[key])])
        return rows.sort((a, b) => Number(b[1]) - Number(a[1]) || Number(b[2]) - Number(a[2]) || (a[0] < b[0] ? -1 : 1)).slice(0, _TOP)
}

const _used = (parts: Made[]) => {
        const rows = parts.map(({ name }): [string, number] => [name, parts.filter((it) => it.uses.includes(name)).length])
        return rows.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, _TOP)
}

// @NOTE half は laid (違反と package tree) か weighed (行数と幅)。空なら両方を返す
export const shape = (parts: Made[], errors: string[], half = '') => {
        const nodes = _nodesOf(parts)
        const laid = [
                '## 規則の違反',
                `${errors.length} 件。規則は packages/procedural/chore/packages/declarative/gate/packages/declarative/rule/packages/declarative/judge が package tree から判定し、1 件でもあれば pkg、wasm、cargo build は error で終わる。`,
                fence(errors),
                '## package tree',
                '`名前  kind/role  行数  ← 外部の package`。kind は d = declarative、p = procedural。role は c = compiler、e = executor、o = その他。▇ 1 つが 25 行。ts は package.json、rs は Cargo.toml を持つ package。同じ名前が declarative と procedural の両方にあるものは | で並べる。',
                fence(tree(nodes[''], (key: string) => nodes[key], (key: string) => _labelOf(parts, key))),
        ]
        const weighed = [
                '## 行数と分岐',
                table(['kind', 'role', 'ts の package', 'ts の行', 'ts の分岐 (if と ?:)', 'rs の package', 'rs の行', 'rs の分岐 (if と match)'], amounts(parts)),
                table(['area', 'ts の package', 'rs の package', 'declarative の行', 'procedural の行', 'compiler の行', 'executor の行'], areas(parts)),
                '## 幅と depth の上位',
                'entry point の file を除く。1 つの src に 8 file 以上、depth 9 以上、package の edge 4 本以上、file 同士の循環は規則の違反。',
                table(['package', 'file', '1 file が使う file の最大', '1 file を使う file の最大', 'depth', 'package の edge'], _wide(parts)),
                '## import される本数の上位',
                table(['package', '本数'], _used(parts)),
        ]
        if (half === 'laid') return laid
        if (half === 'weighed') return weighed
        return [...laid, ...weighed]
}
