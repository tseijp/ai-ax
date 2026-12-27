export interface Made {
        at: string
        name: string
        isRust: boolean
        uses: string[]
        outer: string[]
        counts: Record<string, number>
}

const _KINDS = ['declarative', 'procedural']

const _ROLES = ['compiler', 'executor', 'other']

export const pathOf = ({ at }: Made) => at.split('/').filter((name) => name !== 'packages' && !_KINDS.includes(name))

export const kindOf = ({ at }: Made) => at.split('/').at(-2) ?? ''

export const roleOf = (it: Made) => _ROLES.find((role) => pathOf(it).includes(role)) ?? 'other'

const _both = (rows: Made[]) => [false, true].map((isRust) => rows.filter((it) => it.isRust === isRust))

export const sum = (rows: Made[], key: string) => rows.reduce((sum, it) => sum + it.counts[key], 0)

export const amounts = (parts: Made[]) => {
        const each = (kind: string, role: string) => _both(parts.filter((it) => kindOf(it) === kind && roleOf(it) === role)).flatMap((rows) => [rows.length, sum(rows, 'lines'), sum(rows, 'forks')])
        return _KINDS.flatMap((kind) => _ROLES.map((role) => [kind, role, ...each(kind, role)]))
}

export const areas = (parts: Made[]) => {
        const each = (area: string) => {
                const own = parts.filter((it) => pathOf(it)[0] === area)
                const of = (keyOf: (it: Made) => string, name: string) => sum(own.filter((it) => keyOf(it) === name), 'lines')
                return [area, ..._both(own).map((rows) => rows.length), of(kindOf, 'declarative'), of(kindOf, 'procedural'), of(roleOf, 'compiler'), of(roleOf, 'executor')]
        }
        return [...new Set(parts.map((it) => pathOf(it)[0]))].map(each)
}
