import { modelOf } from '@ai-ax/test-sim-play-model'
import { judgedOf } from '@ai-ax/test-sim-play-shelf'
import { drawn } from './pick.ts'
import { heldOf, same } from './rule.ts'
import type { createRand } from './rand.ts'
import type { Facts, Form, Json, Table, Verdict } from './types.ts'

type Judge = (input: any, table: Table, facts: Facts, was: Facts) => [want: Json, found: Json]

const _DATES = ['created', 'updated']

const _TRASH = '.trash/'

const _SURE = [true, true] as [Json, Json]

const _pairsOf = (cols: string[], row: Json[]) => cols.map((col, at): [string, Json] => [col, row[at] || null])

const _all = (table: Table, rows: [string, Json][][]): [Json, Json] => {
        const dated = table.looks.filter(([, , name, value]) => name === 'kind' && _DATES.includes(value)).map(([, col]) => col)
        const isIn = (pairs: [string, Json][]) => table.rows.some((row) => pairs.every(([col, value]) => dated.includes(col) || row[table.cols.indexOf(col) + 1] === heldOf(table.looks, col, value)))
        const lost = rows.filter((pairs) => !isIn(pairs))
        return [lost as Json, []]
}

const _cell: Judge = ({ row, col, text, marks = [] }, { rows, looks, ...table }) => {
        const inks = looks.filter(([on, name]) => on === row && name === col).map(([, , name, value]) => `${name.split('-')[0]} ${value}`)
        const lost = text ? marks.filter(([start, , name, value]: any) => !inks.includes(`${name} ${start} ${value}`)) : []
        const [gone] = _all({ ...table, looks, rows: rows.filter(([id]) => id === row) }, [_pairsOf([col], [text])])
        return [[gone, lost], [[], []]]
}

const _TEXTS = ['text', 'marks', 'id', 'name', 'pos', 'label']

const _under = ({ tree }: Facts, page: string) => Object.keys(tree).filter((key) => key.startsWith(`pages/${page}/`))

const _usesOf = (facts: Facts, page: string, col: string) => _under(facts, page).flatMap((key) => Object.entries(facts.tree[key])).filter(([key, value]) => !_TEXTS.includes(key) && [value].flat().includes(col)).length

const _kidsOf = ({ tree }: Facts, page: string): string[] => {
        const pages = Object.keys(tree).filter((key) => key.startsWith('pages/') && key.split('/').length === 2)
        return pages.map((key) => tree[key]).filter((it) => (it.parent ?? '') === page).sort((a, b) => a.pos - b.pos).map((it) => it.id)
}

const _moved: Judge = ({ page, parent, before }, _, now, was) => {
        const own = was.tree[`pages/${page}`]?.parent ?? ''
        const on = parent ?? was.tree[`pages/${before || page}`]?.parent ?? ''
        const rest = _kidsOf(was, on).filter((it) => it !== page)
        const at = rest.includes(before) ? rest.indexOf(before) : rest.length
        return [before === page && on === own ? _kidsOf(was, on) : [...rest.slice(0, at), page, ...rest.slice(at)], _kidsOf(now, on)]
}

const _leftOf = ({ tree }: Facts, page: string) => Object.keys(tree).filter((key) => !key.startsWith('files/') && key.split('/')[1] === page)

const _goneOf = (ids: string[]) => ids.filter((it) => !it.startsWith(_TRASH) || !ids.some((id) => id.startsWith(it.slice(_TRASH.length))))

const _patched: Judge = ({ page, id, patch, was: base }, _, now, was) => {
        const [old, made] = [was, now].map(({ tree }) => tree[_under({ tree } as Facts, page).find((it) => it.split('/').pop() === id.split(':').pop())!])
        const size = [...(patch.text ?? '')].findIndex((it, at) => it !== [...(old?.text ?? '')][at])
        const known = patch.marks || size < 0 ? [] : (old?.marks ?? []).filter(([, stop]: any) => stop < size)
        const lost = known.filter((it: Json) => !made.marks?.some((on: Json) => JSON.stringify(on) === JSON.stringify(it)))
        return base || !patch.text ? _SURE : [[patch.text, []], [made?.text, lost]]
}

const _JUDGES: Record<string, Judge> = {
        set_cell: (input, table, facts) => (input.was ? _SURE : _cell(input, table, facts)),
        set_cells: ({ cols, rows = [] }, table) => _all(table, rows.map((row: Json[]) => _pairsOf(cols, row))),
        import_rows: ({ names, rows }, table) => _all(table, rows.map((row: Json[]) => _pairsOf(names, row))),
        add_row: ({ cells = {} }, table) => _all(table, [Object.entries(cells).map(([col, value]): [string, any] => [col, value || null])]),
        add_column: ({ col }, { cols }) => [[], [col].flat().filter((it) => !cols.includes(it))],
        remove_row: ({ row }, { rows, looks }) => [[], [...rows, ...looks].map(([id]) => id).filter((id) => [row].flat().includes(id))],
        remove_column: ({ page, col }, { cols }, now) => [[[], 0], [cols.filter((it) => [col].flat().includes(it)), [col].flat().reduce((sum, it) => sum + _usesOf(now, page, it), 0)]],
        patch_field: ({ page: _, col, ...more }, { looks }) => [Object.keys(more).sort().map((it) => [it, more[it] === true ? '1' : [more[it] || ''].flat().join('\n')]), looks.filter(([id, on, name]) => id === 0 && on === col && Object.hasOwn(more, name)).map((it) => it.slice(2)).sort()] as [Json, Json],
        rename_column: ({ page, col, name }, { cols }, now, was) => [[true, _usesOf(was, page, col)], [cols.includes(name), _usesOf(now, page, name)]],
        rename_page: ({ page, name }, _, now, was) => [[true, _under(was, page).length, _kidsOf(was, page)], [Object.hasOwn(now.tables, name), _under(now, name).length, _kidsOf(now, name)]],
        remove_page: ({ page }, _, now, was) => [[[], []], [_leftOf(now, page), _kidsOf(was, page).filter((id) => now.tree[`pages/${id}`]?.parent !== was.tree[`pages/${page}`]?.parent)]],
        move_page: _moved,
        rename_file: ({ id, name }, _, { files, tree }, was) => [[true, was.tree.pins?.length], [id === 'none' || files.some((it) => it.split('/').includes(name)), tree.pins?.length]],
        remove_file: ({ id }, _, { files }) => [[], _goneOf([id].flat()).filter((it) => files.includes(it))],
        add_file: ({ name }, _, { files }) => [true, files.some((it) => it.split('/').includes(name))],
        patch_item: _patched,
}

const _SLIDES = ['add_row', 'remove_row', 'rename_page', 'remove_page']

export const strayed = (form: string, forms: Form[], facts: Facts, rand: ReturnType<typeof createRand>): Json => {
        const open = _SLIDES.includes(form) ? forms.find(({ name }) => name === 'open_row') : null
        return open ? drawn(open, facts, rand) : null
}

export const openOf = ({ tree, tables }: Facts): [page: string, cells: Json] => [tree.pick, tables[tree.pick]?.rows.find(([id]) => id === tree.row)?.slice(1) ?? null]

export const keptOf = (form: string, { page, name, at, size = 1 }: any, facts: Facts, was: Facts): Json => {
        const [[on, cells], row] = [openOf(facts), facts.tree.row]
        const isIn = at ? row >= at && row < at + size : !was.tables[page]?.rows.some(([id]) => id === row)
        return [form === 'rename_page' && on === name.replaceAll('/', '／') ? page : on, form === 'add_row' && on === page && isIn ? null : cells]
}

export const denied = ({ page, id }: any, { tree }: Facts, error: string): Verdict => {
        const isHeld = Object.keys(tree).some((key) => key.startsWith(`pages/${page}/`) && key.endsWith(`/${String(id).split(':').pop()}`))
        return ['known', !isHeld || !error.includes(`not found: ${id}`), [id, error]]
}

const _NAMED = /_(page|file)$/

export const done = ({ name }: Form, given: any, facts: Facts, was: Facts, reply: any): Verdict[] => {
        const input = _NAMED.test(name) && given.name ? { ...given, name: given.name.replaceAll('/', '／') } : given
        const judge = _JUDGES[name]
        const table = facts.tables[input.page] ?? { cols: [], rows: [], looks: [] }
        const pairs = [judge?.(input, table, facts, was) ?? modelOf(name, input, was.tree, facts.tree), judgedOf(name, input, reply, was, facts)]
        return pairs.flatMap((pair) => (pair ? [same('done', { [name]: pair[0] }, { [name]: pair[1] })] : []))
}
