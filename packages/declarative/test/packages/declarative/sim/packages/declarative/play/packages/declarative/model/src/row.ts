type Json = number | string | boolean | null | Json[] | { [k: string]: Json }

interface Table {
        cols: string[]
        rows: Json[][]
        looks: [row: number, col: string, name: string, value: string][]
}

interface Held {
        tree: Record<string, any>
        tables: Record<string, Table>
}

type Judge = (input: Record<string, any>, now: Held, was: Held, reply: any) => [want: Json, found: Json]

const _tableOf = ({ tables }: Held, page: string): Table => tables[page] ?? { cols: [], rows: [], looks: [] }

const _DATES = ['created', 'updated']

const _idsOf = (held: Held, page: string) => _tableOf(held, page).rows.map(([id]) => id)

const _freshOf = (now: Held, was: Held, page: string) => _tableOf(now, page).rows.filter(([id]) => !_idsOf(was, page).includes(id))

const _textOf = (held: Held, page: string, row: Json, col: string) => _tableOf(held, page).rows.find(([id]) => id === row)?.[_tableOf(held, page).cols.indexOf(col) + 1] || null

const _inksOf = (held: Held, page: string, row: Json, col: string) => _tableOf(held, page).looks.filter(([id, on]) => id === row && on === col).map(([, , name, value]) => [name, value])

const _strays = (now: Held, was: Held, page: string, isOwn: (row: Json, col: string) => boolean): Json => {
        const { cols, looks } = _tableOf(was, page)
        const dated = looks.filter(([, , name, value]) => name === 'kind' && _DATES.includes(value)).map(([, col]) => col)
        const kept = _idsOf(was, page).filter((id) => _idsOf(now, page).includes(id))
        const spots = kept.flatMap((id) => cols.filter((col) => !dated.includes(col) && !isOwn(id, col)).map((col): [Json, string] => [id, col]))
        const [from, to] = [was, now].map((it) => spots.map(([id, col]) => JSON.stringify([_textOf(it, page, id, col), _inksOf(it, page, id, col).sort()])))
        return spots.filter((_, at) => from[at] !== to[at])
}

const _flagged = (name: string): Judge => ({ page, row, on }, now, was) => {
        const [had, has] = [was, now].map((it) => _inksOf(it, page, row, '').some(([key, value]) => key === name && value === '1'))
        return [on ?? !had, has]
}

const _pictured = (name?: string): Judge => ({ page, row, col = name }, now, was) => {
        const [had, has] = [was, now].map((it) => _textOf(it, page, row, col))
        return [[[], true], [_strays(now, was, page, (id, on) => id === row && on === col), had === has || Boolean(has)]]
}

const _dropped: Judge = ({ page }, now, was, reply) => [
        [_idsOf(was, page).filter((id) => !_idsOf(now, page).includes(id)).sort(), []],
        [[reply].flat().filter((id) => _idsOf(was, page).includes(id)).sort(), _strays(now, was, page, () => false)],
]

const _shapeOf = ({ tree, tables }: Held, page: string): Json => [tables[page]?.cols ?? [], Object.keys(tree).filter((key) => key.startsWith(`pages/${page}/`)).map((key) => tree[key].kind ?? '').sort()]

const _inked: Judge = ({ page, cols, name, value, text }, now, was, reply) => {
        const spots = [reply].flat().flatMap((row) => cols.map((col: string) => [row, col]))
        const isFill = name === 'fill' && !text
        const inksOf = ([row, col]: [Json, string]) => _inksOf(now, page, row, col).filter(([key]) => (isFill || !key.includes(' ') ? key === name : !name || key.split(' ')[0] === name))
        const isDone = (spot: [Json, string]) => (value === null ? inksOf(spot).length === 0 : inksOf(spot).length > 0 || (!isFill && !_textOf(now, page, ...spot)))
        const texts = [was, now].map((it) => _idsOf(it, page).map((row) => cols.map((col: string) => _textOf(it, page, row, col))))
        return [[[], [], texts[0]], [spots.filter((spot: any) => !isDone(spot)), _strays(now, was, page, (row, col) => [reply].flat().includes(row) && cols.includes(col)), texts[1]]]
}

const _optionsOf = (it: string | string[]) => (Array.isArray(it) ? it : it.split(it.includes('\n') ? '\n' : ',')).map((found) => found.trim()).filter(Boolean).join('\n')

const _styled: Judge = ({ page, col, kind, options, required }, now) => {
        const given = { kind, options: options === undefined ? undefined : _optionsOf(options), required: required === undefined ? undefined : required ? '1' : '' }
        const want = Object.entries(given).filter(([, value]) => value !== undefined)
        const wornOf = (on: string): Json => want.map(([key]) => [key, _inksOf(now, page, 0, on).find(([name]) => name === key)?.[1] ?? ''])
        return [[col].flat().map(() => want) as Json, [col].flat().map(wornOf)]
}

const _JUDGES: Record<string, Judge> = {
        add_column: _styled,
        add_field: _styled,
        patch_field: _styled,
        add_page: ({ parent = '' }, now, was, { page }) => [[true, parent, Object.keys(was.tables).length + 1], [!Object.hasOwn(was.tables, page), now.tree[`pages/${page}`]?.parent ?? '', Object.keys(now.tables).length]],
        copy_page: ({ page }, now, was, reply) => [_shapeOf(was, page), _shapeOf(now, reply.page)],
        trash_page: ({ page, on = true }, { tree }) => [on, Boolean(tree[`pages/${page}`]?.trashed)],
        publish: (_, { tree }) => [true, Boolean(tree.published)],
        unpublish: (_, { tree }) => ['', tree.published ?? ''],
        copy_row: ({ page, row }, now, was) => {
                const made = _freshOf(now, was, page)
                return [[1, was.tables[page].rows.find(([id]) => id === row)!.length], [made.length, made[0]?.length ?? 0]]
        },
        pin_row: _flagged('pin'),
        trash_row: _flagged('trash'),
        remove_row: _dropped,
        remove_track: _dropped,
        add_event: ({ page, at }, now, was) => [[true], _freshOf(now, was, page).map((row) => row.includes(at))],
        move_event: ({ page, row, at }, now) => [true, now.tables[page].rows.some((it) => it[0] === row && it.includes(at))],
        set_cells: ({ page, rows, view }, now, _, reply) => [[view?.to || !rows ? reply.length : rows.length, true], [reply.length, reply.every((id: Json) => _idsOf(now, page).includes(id))]],
        import_csv: ({ page }, now, was, { size }) => [[size, []], [_freshOf(now, was, page).length, _strays(now, was, page, () => false)]],
        upload_track: ({ page }, now, was, reply) => [[reply?.count ?? 0, []], [_freshOf(now, was, page).length, _strays(now, was, page, () => false)]],
        upload_cell: _pictured(),
        set_art: _pictured('art'),
        set_cue: ({ page, row, cue, sec }, now, was) => [[[], sec === undefined], [_strays(now, was, page, (id, on) => id === row && [cue, 'audio'].includes(on)), _textOf(now, page, row, cue) === null]],
        set_grid: ({ page, row, bpm }, now, was) => [[[], Number(bpm ?? _textOf(was, page, row, 'bpm'))], [_strays(now, was, page, (id, on) => id === row && ['bpm', 'audio'].includes(on)), Number(_textOf(now, page, row, 'bpm'))]],
        set_style: ({ page, row, col, name, value }, now) => [value || null, _inksOf(now, page, row, col).find(([key]) => key === name)?.[1] ?? null],
        format_cells: _inked,
        upload_brand: ({ key }, { tree }, was) => [true, Boolean(tree[`site/${key}`]) || was.tree[`site/${key}`] === tree[`site/${key}`]],
        upload_image: ({ page, id, name }, { tree }, was) => {
                const key = Object.keys(tree).find((it) => it.startsWith(`pages/${page}/`) && it.split('/').pop() === String(id).split(':').pop())!
                const [had, has] = [was, { tree }].map((it) => it.tree[key]?.[name ?? 'src'] ?? null)
                return [true, had === has || Boolean(has)]
        },
}

export const rowOf = (form: string, input: Record<string, any>, now: Held, was: Held, reply: any): [want: Json, found: Json] | null => _JUDGES[form]?.(input, now, was, reply) ?? null
