import { namedOf } from './name.ts'

type Json = number | string | boolean | null | Json[] | { [k: string]: Json }

interface Seen {
        tree: Record<string, any>
        tables: Record<string, { cols: string[]; rows: Json[][] }>
}

export const stateOf = (form: string, input: Record<string, any>, now: Record<string, any>): [want: Json, found: Json] | null => {
        if (form === 'set_site') return [input.value, now[`site/${input.key}`] ?? '']
        const [fields, own] = [Object.keys(input), form.slice(4)]
        if (!form.startsWith('set_') || fields.includes('page')) return null
        const known = fields.length === 1 && Object.hasOwn(now, own) ? [[fields[0], own]] : fields.filter((it) => Object.hasOwn(now, it)).map((it) => [it, it])
        return known.length > 0 ? [known.map(([it]) => input[it]), known.map(([, key]) => now[key])] : null
}

const _kindOf = (it: Json) => (Array.isArray(it) ? 'list' : it === null ? 'null' : typeof it)

const _isLike = (base: any, it: any): boolean => {
        if (base === null) return true
        if (_kindOf(base) !== _kindOf(it)) return false
        return _kindOf(base) !== 'object' || Object.keys(base).every((key) => _isLike(base[key], it[key]))
}

export const oddOf = (base: Record<string, any>, now: Record<string, any>) => Object.keys(base).filter((key) => Object.hasOwn(now, key) && !_isLike(base[key], now[key])).map((key) => [key, now[key]])

export const openOf = ({ tree, tables }: Seen): [page: string, cells: Json] => [tree.pick, tables[tree.pick]?.rows.find(([id]) => id === tree.row)?.slice(1) ?? null]

export const keptOf = (form: string, input: any, now: Seen, was: Seen): Json => {
        const { page, name, at, size = 1 } = namedOf(form, input, was.tables)
        const [[on, cells], row] = [openOf(now), now.tree.row]
        const isIn = at ? row >= at && row < at + size : !was.tables[page]?.rows.some(([id]) => id === row)
        return [form === 'rename_page' && on === name ? page : on, form === 'add_row' && on === page && isIn ? null : cells]
}
