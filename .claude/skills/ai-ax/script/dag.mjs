import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const _ROOT = fileURLToPath(new URL('../../../../packages', import.meta.url))

const _SKIP = ['node_modules', 'dist', '.git']

const _IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*['"]([^'"]+)['"]/g

const _SHAPES = { declarative: ['["', '"]'], procedural: ['(["', '"])'], share: ['{{"', '"}}'] }

const _ARROWS = { child: '-->', share: '-.->', root: '-.->', cross: '==>' }

const _THEMES = {
        dark: {
                edges: { root: 'stroke:#9aa0a6,stroke-width:0.5px,stroke-opacity:0.3', share: 'stroke:#8ab4f8,stroke-width:1px,stroke-opacity:0.45', child: 'stroke:#f1f3f4,stroke-width:2px', cross: 'stroke:#f28b82,stroke-width:3px' },
                nodes: { declarative: 'fill:#202124,stroke:#f1f3f4,color:#f1f3f4', procedural: 'fill:#3c4043,stroke:#bdc1c6,color:#f1f3f4', share: 'fill:#202124,stroke:#5f6368,color:#9aa0a6' },
        },
        light: {
                edges: { root: 'stroke:#9aa0a6,stroke-width:0.5px,stroke-opacity:0.3', share: 'stroke:#4185f4,stroke-width:1px,stroke-opacity:0.45', child: 'stroke:#1f1f21,stroke-width:2px', cross: 'stroke:#d93025,stroke-width:3px' },
                nodes: { declarative: 'fill:#ffffff,stroke:#1f1f21,color:#1f1f21', procedural: 'fill:#f1f1f1,stroke:#8b8b8b,color:#1f1f21', share: 'fill:#fafafa,stroke:#d9d9d9,color:#8b8b8b' },
        },
}

const _THEME = _THEMES[process.argv[3]] ?? _THEMES.dark

const _STYLES = _THEME.edges

const _ORDER = Object.keys(_STYLES)

const _MARKS = { declarative: 'D', procedural: 'P', share: 'S' }

const _dirs = (dir) =>
        readdirSync(dir)
                .filter((name) => !_SKIP.includes(name))
                .map((name) => join(dir, name))
                .filter((path) => statSync(path).isDirectory())

const _walk = (dir) => [dir, ..._dirs(dir).flatMap(_walk)]

const _files = (dir) => (existsSync(dir) ? readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? _files(join(dir, name)) : /\.(ts|tsx|mjs|js)$/.test(name) ? [join(dir, name)] : [])) : [])

const _pathOf = (dir) => relative(_ROOT, dir).split(sep).join('/')

const _aliasOf = (path) => {
        const parts = path.split('/')
        const words = parts.flatMap((part, at) => (part === 'packages' || part === 'declarative' ? [] : part === 'procedural' ? (parts[at + 1] === 'share' ? [] : ['procedural']) : [part]))
        return `@ai-ax/${words.join('-')}`
}

const _nameOf = (dir, alias) => (existsSync(join(dir, 'package.json')) ? (JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).name ?? alias) : alias)

const _kindOf = (path) => {
        const parts = path.split('/')
        if (parts[parts.length - 1] === 'share') return 'share'
        return parts[parts.length - 2] === 'procedural' ? 'procedural' : 'declarative'
}

const _scan = () =>
        _walk(_ROOT)
                .filter((dir) => _files(join(dir, 'src')).length > 0)
                .map((dir) => {
                        const path = _pathOf(dir)
                        const texts = _files(join(dir, 'src')).map((file) => readFileSync(file, 'utf8'))
                        const specs = [...new Set(texts.flatMap((text) => [...text.matchAll(_IMPORT)].map((found) => found[1])))].filter((spec) => !spec.startsWith('.'))
                        return { path, alias: _aliasOf(path), name: _nameOf(dir, _aliasOf(path)), kind: _kindOf(path), area: path.split('/')[1] ?? path, depth: path.split('/packages/').length - 1, lines: texts.reduce((sum, text) => sum + text.split('\n').length, 0), specs }
                })

const _classOf = (from, to) => {
        const rest = to.path.startsWith(`${from.path}/packages/`) ? to.path.slice(from.path.length + 10).split('/') : []
        const owner = to.path.replace(/\/packages\/procedural\/share$/, '')
        const isChild = rest.length === 1 || (rest.length === 2 && ['declarative', 'procedural'].includes(rest[0]))
        if (to.path === 'procedural/share') return 'root'
        if (isChild) return to.kind === 'share' ? 'share' : 'child'
        if (to.kind === 'share' && (from.path === owner || from.path.startsWith(`${owner}/`))) return 'share'
        return 'cross'
}

const _link = (packages) => {
        const byName = new Map(packages.flatMap((found) => [[found.name, found], [found.alias, found]]))
        const found = packages.flatMap((from) => from.specs.filter((spec) => byName.has(spec) && byName.get(spec) !== from).map((spec) => ({ from, to: byName.get(spec), kind: _classOf(from, byName.get(spec)) })))
        const edges = _ORDER.flatMap((kind) => found.filter((edge) => edge.kind === kind))
        const externals = packages.map((from) => [from, from.specs.filter((spec) => !byName.has(spec)).map((spec) => (spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]))])
        return { edges, externals: new Map(externals.map(([from, specs]) => [from, [...new Set(specs)].sort()])) }
}

const _cycles = (packages, edges) => {
        const state = new Map()
        const found = []
        const visit = (node, trail) => {
                if (state.get(node) === 2) return
                if (state.get(node) === 1) return void found.push([...trail.slice(trail.indexOf(node)), node].map((item) => item.alias).join(' → '))
                state.set(node, 1)
                edges.filter((edge) => edge.from === node).forEach((edge) => visit(edge.to, [...trail, node]))
                state.set(node, 2)
        }
        packages.forEach((node) => visit(node, []))
        return found
}

const _short = (name) => name.replace('@ai-ax/', '')

const _label = (found) => (/\/packages\/(declarative|procedural)\//.test(found.path) ? found.path.split('/').pop() : _short(found.alias))

const _mermaid = (packages, edges) => {
        const id = (node) => `n${packages.indexOf(node)}`
        const node = (found) => `        ${id(found)}${_SHAPES[found.kind][0]}${_label(found)}<br/>${found.lines}L${_SHAPES[found.kind][1]}:::${found.kind}`
        const areas = [...new Set(packages.map((found) => found.area))]
        const groups = areas.flatMap((area) => [`    subgraph ${area}`, ...packages.filter((found) => found.area === area).map(node), '    end'])
        const styles = _ORDER.map((kind) => [kind, edges.flatMap((edge, at) => (edge.kind === kind ? [at] : []))]).filter(([, list]) => list.length)
        return [
                '```mermaid',
                'flowchart LR',
                ...Object.keys(_THEME.nodes).map((kind) => `    classDef ${kind} ${_THEME.nodes[kind]}`),
                ...groups,
                ...edges.map((edge) => `    ${id(edge.from)} ${_ARROWS[edge.kind]} ${id(edge.to)}`),
                ...styles.map(([kind, list]) => `    linkStyle ${list.join(',')} ${_STYLES[kind]}`),
                '```',
        ]
}

const _tree = (packages, edges) => {
        const kids = (node) => packages.filter((found) => found.path.startsWith(`${node.path}/packages/`) && found.depth === node.depth + 1)
        const tops = packages.filter((found) => found.depth === 0)
        const count = (node, kind, side) => edges.filter((edge) => edge[side] === node && (kind === 'any' || edge.kind === kind)).length
        const line = (node, indent) => `${indent}${_MARKS[node.kind]} ${_label(node)}  ${node.lines}L  child:${count(node, 'child', 'from')} share:${count(node, 'share', 'from') + count(node, 'root', 'from')} cross:${count(node, 'cross', 'from')} in:${count(node, 'any', 'to')}`
        const draw = (node, indent) => [line(node, indent), ...kids(node).flatMap((kid) => draw(kid, `${indent}    `))]
        return ['```', ...tops.flatMap((node) => draw(node, '')), '```']
}

const _table = (head, rows) => [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((row) => `| ${row.join(' | ')} |`)]

const _stats = (packages, edges, externals, cycles) => {
        const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0)
        const out = (node) => edges.filter((edge) => edge.from === node && edge.kind === 'child').length
        const areas = [...new Set(packages.map((found) => found.area))]
        const lines = (area, kind) => sum(packages.filter((found) => found.area === area && (kind === 'declarative') === (found.kind === 'declarative')), (found) => found.lines)
        const degrees = [...new Set(packages.map(out))].sort((a, b) => a - b)
        const fans = packages.map((node) => [node, edges.filter((edge) => edge.to === node).length]).sort((a, b) => b[1] - a[1]).slice(0, 10)
        const crosses = edges.filter((edge) => edge.kind === 'cross')
        return [
                '## 領域ごとの行数 (declarative : procedural + share)',
                '',
                ..._table(['area', 'packages', 'declarative', 'procedural', 'ratio'], areas.map((area) => [area, packages.filter((found) => found.area === area).length, lines(area, 'declarative'), lines(area, 'procedural'), (lines(area, 'declarative') / Math.max(1, lines(area, 'procedural'))).toFixed(2)])),
                '',
                '## 子 package への edge 数の分布',
                '',
                ..._table(['child edges', 'packages', '該当'], degrees.map((degree) => [degree, packages.filter((node) => out(node) === degree).length, degree > 2 ? packages.filter((node) => out(node) === degree).map((node) => `\`${_short(node.alias)}\``).join(' ') : ''])),
                '',
                '## import される本数の上位',
                '',
                ..._table(['package', 'kind', 'in'], fans.map(([node, count]) => [`\`${_short(node.alias)}\``, node.kind, count])),
                '',
                '## 規則の外の edge (兄弟、祖先以外の share、子孫の飛び越し)',
                '',
                ...(crosses.length ? _table(['from', 'to'], crosses.map((edge) => [`\`${_short(edge.from.alias)}\``, `\`${_short(edge.to.alias)}\``])) : ['0 件']),
                '',
                '## 循環',
                '',
                ...(cycles.length ? cycles.map((cycle) => `- ${cycle}`) : ['0 件']),
                '',
                '## 外部 package への依存',
                '',
                ..._table(['package', 'externals'], packages.filter((node) => externals.get(node).length).map((node) => [`\`${_short(node.alias)}\``, externals.get(node).join(', ')])),
        ]
}

const _render = () => {
        const packages = _scan()
        const { edges, externals } = _link(packages)
        const cycles = _cycles(packages, edges)
        const legend = '四角 = declarative、角丸 = procedural、六角 = share。太い実線 = 親から子、薄い青の点線 = 祖先の share、ごく薄い灰の点線 = `@ai-ax/share`、赤の太線 = 規則の外。share への edge は先に描くので他の線の下に入る。node の数字は src の行数。'
        const head = [`# ai-ax package DAG`, '', `packages ${packages.length} / edges ${edges.length} / cycles ${cycles.length}`, '', legend, '']
        const tree = ['', '## directory の木 (D = declarative、P = procedural、S = share)', '', ..._tree(packages, edges), '']
        return [...head, ..._mermaid(packages, edges), ...tree, ..._stats(packages, edges, externals, cycles), ''].join('\n')
}

const _out = process.argv[2]

if (_out) writeFileSync(_out, _render())

if (!_out) process.stdout.write(_render())
