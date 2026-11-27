import { fence, table, tree } from './md.ts'
import { KINDS, packs } from './pack.ts'
import type { Part } from './md.ts'
import type { Pack } from './pack.ts'

const ROLES = ['compiler', 'executor', 'other']

const LIMITS = { edges: 3, lines: 130, fans: 10 }

const BAR = 25

const LEGEND = '`名前  kind/role  行数  ← 外部の package`。kind は d = declarative、p = procedural。role は c = compiler、e = executor、o = その他。▇ 1 つが 25 行。'

const _isAllowed = (pack: Pack, found: Pack[], spec: string) => {
        const target = found.find((other) => other.name === spec.split('/').slice(0, 2).join('/'))
        const isShare = !!target && target.kind === 'procedural' && pack.dir.startsWith(target.dir.split('/').slice(0, -3).join('/') + '/')
        return !target || pack.children.includes(target.name) || isShare
}

const _cycles = (found: Pack[]): string[] => {
        const state = new Map<Pack, number>()
        const seen: string[] = []
        const visit = (pack: Pack, trail: Pack[]): void => {
                if (state.get(pack) === 2) return
                if (state.get(pack) === 1) return void seen.push([...trail.slice(trail.indexOf(pack)), pack].map((item) => item.name).join(' → '))
                state.set(pack, 1)
                found.filter((other) => other !== pack && pack.imports.includes(other.name)).forEach((other) => visit(other, [...trail, pack]))
                state.set(pack, 2)
        }
        found.forEach((pack) => visit(pack, []))
        return seen
}

export const strays = (found: Pack[]): string[] => found.flatMap((pack) => pack.imports.filter((spec) => !_isAllowed(pack, found, spec)).map((spec) => `${pack.name} -> ${spec}`))

export const structure = (scope: string, root: string): Part[] => {
        const found = packs(scope, root)
        const sum = (list: Pack[], of: (pack: Pack) => number) => list.reduce((total, pack) => total + of(pack), 0)
        const label = (pack: Pack) => `${pack.name.slice(scope.length + 1).split('-').at(-1)}  ${pack.kind[0]}/${pack.role[0]}  ${pack.lines} ${'▇'.repeat(Math.ceil(pack.lines / BAR))}${pack.externals.length ? `  ← ${pack.externals.join(' ')}` : ''}`
        const kids = (pack: Pack) => found.filter((other) => pack.children.includes(other.name))
        const groups = KINDS.flatMap((kind) => ROLES.map((role) => [kind, role, found.filter((pack) => pack.kind === kind && pack.role === role)] as const))
        const areas = [...new Set(found.map((pack) => pack.area))].map((area) => [area, found.filter((pack) => pack.area === area)] as const)
        const fans = found.map((pack) => [pack.name, found.filter((other) => other.imports.includes(pack.name)).length] as const).sort((a, b) => b[1] - a[1]).slice(0, LIMITS.fans)
        const wide = found.filter((pack) => pack.children.filter((kid) => pack.imports.includes(kid) && !kid.endsWith('-share')).length > LIMITS.edges).map((pack) => pack.name)
        return [
                '## 木',
                LEGEND,
                fence(tree(found.filter((pack) => !found.some((other) => other.children.includes(pack.name))), kids, label)),
                '## 行数と分岐',
                table(['kind', 'role', 'package', '行', '分岐 (if と ?:)'], groups.map(([kind, role, list]) => [kind, role, list.length, sum(list, (pack) => pack.lines), sum(list, (pack) => pack.branches)])),
                table(['area', 'package', 'declarative の行', 'procedural の行', 'compiler の行', 'executor の行'], areas.map(([area, list]) => [area, list.length, ...KINDS.map((kind) => sum(list.filter((pack) => pack.kind === kind), (pack) => pack.lines)), ...ROLES.slice(0, 2).map((role) => sum(list.filter((pack) => pack.role === role), (pack) => pack.lines))])),
                '## import される本数の上位',
                table(['package', '本数'], fans.map(([name, count]) => [name, count])),
                `## 子への import が ${LIMITS.edges} 本を超える package`,
                fence(wide),
                `## ${LIMITS.lines} 行を超える file を持つ package`,
                fence(found.filter((pack) => pack.longest > LIMITS.lines).map((pack) => `${pack.name} ${pack.longest}`)),
                '## 木の外へ向かう import',
                fence(strays(found)),
                '## 循環',
                fence(_cycles(found)),
        ]
}
