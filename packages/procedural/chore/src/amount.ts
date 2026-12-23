import type { Crate } from './crate.ts'

const _ROLES = ['compiler', 'executor', 'other']

export const sum = (rows: (Crate | undefined)[], key: 'lines' | 'branches') => rows.reduce((sum, it) => sum + (it?.[key] ?? 0), 0)

export const amounts = (found: Crate[], built: Crate[]) => {
        const each = (kind: string, role: string) => {
                const [ts, rs] = [found, built].map((rows) => rows.filter((it) => it.kind === kind && it.role === role))
                return [kind, role, ts.length, sum(ts, 'lines'), sum(ts, 'branches'), rs.length, sum(rs, 'lines'), sum(rs, 'branches')]
        }
        return ['declarative', 'procedural'].flatMap((kind) => _ROLES.map((role) => each(kind, role)))
}

export const areas = (found: Crate[], built: Crate[]) => {
        const each = (area: string) => {
                const [ts, rs] = [found, built].map((rows) => rows.filter((it) => it.area === area))
                const both = [...ts, ...rs]
                const of = (key: 'kind' | 'role', name: string) => sum(both.filter((it) => it[key] === name), 'lines')
                return [area, ts.length, rs.length, of('kind', 'declarative'), of('kind', 'procedural'), of('role', 'compiler'), of('role', 'executor')]
        }
        return [...new Set([...found, ...built].map((it) => it.area))].map(each)
}
