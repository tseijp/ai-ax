import { modelOf, namedOf, rowOf, saidOf, stateOf } from '@ai-ax/test-sim-play-model'
import { judgedOf } from '@ai-ax/test-sim-play-shelf'
import { drawn } from './pick.ts'
import { coreOf, heldOf, plain, same } from './rule.ts'
import type { createRand } from './rand.ts'
import type { Facts, Form, Json, Table, Verdict } from './types.ts'

type Pair = [want: Json, found: Json]

type Judge = (input: any, table: Table, facts: Facts, was: Facts) => Pair

const _TRASH = '.trash/'

const _SURE = [true, true] as [Json, Json]

const _pairsOf = (cols: string[], row: Json[]) => cols.map((col, at): [string, Json] => [col, row[at] || null])

const _all = (table: Table, rows: [string, Json][][]): [Json, Json] => {
        const dated = table.looks.filter(([, , name, value]) => name === 'kind' && ['created', 'updated'].includes(value)).map(([, col]) => col)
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

const _strayOf = (now: Facts, was: Facts) => now.loose.filter((it) => !was.loose.includes(it))

const _isCalled = (files: string[], name: string) => files.some((it) => it.split('/').includes(name.replace(/^\.+/, '').replace(/\//g, '／')))

const _LOOSE = ['text', 'marks', 'span', 'height', 'col']

const _patched: Judge = ({ page, id, patch, was: base }, _, now, was) => {
        const [old, made] = [was, now].map(({ tree }) => (id ? tree[_under({ tree } as Facts, page).find((it) => it.split('/').pop() === id.split(':').pop())!] : tree[`pages/${page}`]))
        const size = [...(patch.text ?? '')].findIndex((it, at) => it !== [...(old?.text ?? '')][at])
        const known = patch.marks || size < 0 ? [] : (old?.marks ?? []).filter(([, stop]: any) => stop < size)
        const lost = known.filter((it: Json) => !made.marks?.some((on: Json) => JSON.stringify(on) === JSON.stringify(it)))
        const keys = Object.keys(patch).filter((it) => !base && !_LOOSE.includes(it))
        const [want, found] = [patch, made].map((it) => keys.map((key) => it?.[key] ?? null))
        return [[base || !patch.text ? '' : patch.text, [], want], [base || !patch.text ? '' : made?.text, base ? [] : lost, found]]
}

const _JUDGES: Record<string, Judge> = {
        set_cell: (input, table, facts) => (input.was ? _SURE : _cell(input, table, facts)),
        set_cells: ({ cols, rows = [] }, table) => _all(table, rows.map((row: Json[]) => _pairsOf(cols, row))),
        import_rows: ({ names, rows }, table) => _all(table, rows.map((row: Json[]) => _pairsOf(names, row))),
        add_row: ({ cells = {} }, table) => _all(table, [Object.entries(cells).map(([col, value]): [string, any] => [col, value || null])]),
        add_column: ({ col, before }, { cols }) => [[[], true], [[col].flat().filter((it) => !cols.includes(it)), !cols.includes(before) || cols[cols.indexOf(before) - 1] === [col].flat().at(-1)]],
        clear_row: ({ row }, { rows, ...table }) => _all({ ...table, rows: rows.filter(([id]) => id === row) }, [table.cols.map((col): [string, Json] => [col, null])]),
        clear_column: ({ col }, { cols, rows }) => [[], cols.includes(col) ? rows.filter((row) => row[cols.indexOf(col) + 1] !== null).map(([id]) => id) : []],
        remove_row: ({ row }, { rows, looks }) => [[], [...rows, ...looks].map(([id]) => id).filter((id) => [row].flat().includes(id))],
        remove_column: ({ page, col }, { cols }, now) => [[[], 0], [cols.filter((it) => [col].flat().includes(it)), [col].flat().reduce((sum, it) => sum + _usesOf(now, page, it), 0)]],
        rename_column: ({ page, col, name }, { cols }, now, was) => [[true, _usesOf(was, page, col)], [cols.includes(name), _usesOf(now, page, name)]],
        rename_page: ({ page, name }, _, now, was) => [[true, _under(was, page).length, _kidsOf(was, page)], [Object.hasOwn(now.tables, name), _under(now, name).length, _kidsOf(now, name)]],
        remove_page: ({ page }, _, now, was) => [[[], []], [_leftOf(now, page), _kidsOf(was, page).filter((id) => now.tree[`pages/${id}`]?.parent !== was.tree[`pages/${page}`]?.parent)]],
        move_page: _moved,
        rename_file: ({ id, name }, _, { files, tree }, was) => [[true, was.tree.pins?.length], [id === 'none' || _isCalled(files, name), tree.pins?.length]],
        remove_file: ({ id }, _, now, was) => [[[], []], [_goneOf([id].flat()).filter((it) => now.files.includes(it)), _strayOf(now, was)]],
        empty_trash: (_, __, now, was) => [[[], []], [now.files.filter((it) => it.startsWith(_TRASH)), _strayOf(now, was)]],
        add_file: ({ name }, _, { files }) => [true, _isCalled(files, name)],
        patch_item: _patched,
        patch_section: _patched,
        patch_page: _patched,
}

const _SLIDES = ['add_row', 'remove_row', 'rename_page', 'remove_page']

export const strayed = (form: string, forms: Form[], facts: Facts, rand: ReturnType<typeof createRand>): Json => {
        const open = _SLIDES.includes(form) ? forms.find(({ name }) => name === 'open_row') : null
        return open ? drawn(open, facts, rand) : null
}

// @NOTE field を 1 つも置かない page (player) では、どの列も layout に無い
export const seated = (now: Facts, was: Facts): Verdict => {
        const _bareOf = (facts: Facts, page: string) => facts.tables[page].cols.filter((col) => _usesOf(facts, page, col) === 0)
        const grown = Object.keys(now.tables).filter((page) => was.tables[page] && now.tables[page].cols.length > was.tables[page].cols.length)
        const lost = grown.filter((page) => _bareOf(was, page).length < was.tables[page].cols.length && _bareOf(now, page).length > _bareOf(was, page).length)
        return ['seat', lost.length === 0, lost.map((page) => [page, _bareOf(now, page)])]
}

export const denied = (form: string, { page, id }: any, { tree }: Facts, error: string): Verdict => {
        const isHeld = Object.keys(tree).some((key) => key.startsWith(`pages/${page}/`) && key.endsWith(`/${String(id).split(':').pop()}`))
        const isShut = error === 'open a file first' && !/^(publish|unpublish|merge_inbox)$/.test(form)
        return ['known', !isShut && (!isHeld || !error.includes(`not found: ${id}`)), [form, id, error]]
}

const _WIDE = /_page$|^publish$/

const _framed = (form: string, { page }: any, now: Facts, was: Facts, isJudged: boolean): Verdict[] => {
        const [from, to] = [was, now].map(coreOf)
        const isOwn = (key: string) => `${key.replace(/^pages\//, '')}/`.startsWith(`${page}/`)
        const moved = Object.keys({ ...from, ...to }).filter((key) => plain(from[key]) !== plain(to[key]))
        const far = page === undefined || _WIDE.test(form) ? [] : moved.filter((key) => !isOwn(key))
        return [['frame', far.length === 0, far.slice(0, 5)], ['blind', isJudged || moved.length === 0, [form, ...moved.slice(0, 3)]]]
}

export const done = ({ name }: Form, given: any, facts: Facts, was: Facts, reply: any): Verdict[] => {
        const input = namedOf(name, given, was.tables)
        const pairs = [_JUDGES[name]?.(input, facts.tables[input.page] ?? { cols: [], rows: [], looks: [] }, facts, was) ?? modelOf(name, input, was.tree, facts.tree), judgedOf(name, input, reply, was, facts), saidOf(name, input, reply), stateOf(name, input, facts.tree), rowOf(name, input, facts, was, reply)]
        return [..._framed(name, input, facts, was, pairs.some(Boolean)), ...pairs.flatMap((pair) => (pair ? [same('done', { [name]: pair[0] }, { [name]: pair[1] })] : []))]
}
