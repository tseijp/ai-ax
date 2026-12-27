import { boxesOf, itemsOf, spotsOf } from '@ai-ax/test-sim-play-model'
import { FAR } from './rand.ts'
import type { createRand } from './rand.ts'
import type { Facts, Form, Json } from './types.ts'

type Rand = ReturnType<typeof createRand>

const _MADE = /^(add|create)_/

const _DATE = '2026-12-24'

const _WHEN = ['at', 'date']

const _QUERY = 'select "name" from "sqlite_master"'

const _WORN: Record<string, string> = { bold: '1', italic: '1', underline: '1', strike: '1', code: '1', color: '#dc2626', fill: '#fde68a', size: '18', spacing: '2', indent: '1', align: 'center', heading: 'heading', list: 'bullet', link: 'https://example.com', font: 'serif' }

const _PARTS: Record<string, string> = { ...Object.fromEntries(['closed', 'collapsible', 'fix', 'list', 'home', 'hidden', 'trashed', 'open'].map((it) => [it, 'flag'])), ...Object.fromEntries(['height', 'span', 'count'].map((it) => [it, 'count'])), rows: 'grid', ys: 'words' }

const _OFTEN = ['row', 'col', 'rows', 'view', 'grow', 'patch', 'cells', 'down']

const _EITHER = ['row', 'view']

const _HERE = /_(item|active)$/

const _LATE = 3

const _pageOf = ({ name, fields }: Form, { tree, tables }: Facts, rand: Rand) => {
        const pages = Object.keys(tables)
        const inner = name.includes('page') ? pages.filter((it) => tree[`pages/${it}`]?.parent && pages.some((on) => tree[`pages/${on}`]?.parent === it)) : []
        if (inner.length > 0 && rand.below(2)) return rand.pick(inner)
        const full = pages.filter((it) => tables[it].rows.length > 0)
        const isLone = fields.row === 'count' || full.length > 0
        return rand.pick('row' in fields && isLone ? full : pages)
}

const _fitted = (made: Record<string, any>, fields: Form['fields'], rand: Rand): Record<string, any> => {
        const { down, rows, value, ...rest } = made
        const [isDown, isLoose] = [down && made.view?.to, 'kind' in fields && 'text' in fields && made.kind !== 'field']
        const worn = 'value' in fields && Object.hasOwn(_WORN, made.name) && rand.below(8) ? _WORN[made.name] : value
        return { ...rest, ...(isLoose ? { col: undefined } : {}), ...('value' in made ? { value: worn } : {}), ...(isDown ? { down } : {}), ...('rows' in made && !isDown ? { rows } : {}) }
}

const _drawn = ({ name, fields }: Form, { tree, tables, files }: Facts, rand: Rand): Record<string, any> => {
        const isHere = _HERE.test(name) && !('page' in fields)
        const page = isHere ? tree.page : _pageOf({ name, fields }, { tree, tables, files }, rand)
        const { cols, rows } = tables[page] ?? { cols: [], rows: [] }
        const spots = spotsOf(tree, page, name)
        const isFresh = _MADE.test(name)
        const one = () => rand.pick(rand.below(2) ? cols : cols.slice(-1))
        const some = [cols.slice(-1), [...new Set([one(), one()])].filter(Boolean), cols.filter(() => rand.below(Math.max(2, cols.length >> 1)) === 0)][Math.min(rand.below('cols' in fields && 'names' in fields ? 3 : 6), 2)]
        const names = some.length > 0 ? some : cols.slice(0, 1)
        const cell = () => (rand.below(6) === 0 ? null : rand.word())
        const at = rand.below(Math.max(1, spots.length))
        const isFile = name.includes('file')
        const word = () => (rand.below(2) ? rand.word() : String(rand.pick(rows)?.[1 + rand.below(cols.length)] ?? ''))
        const dirs = ['', ...files.filter((it) => it.endsWith('/') && !it.startsWith('.')).map((it) => it.slice(0, -1))]
        const _new = (used: string[]) => (used.length > 0 && rand.below(4) === 0 ? rand.pick(used) : rand.fresh())
        const _id = () => ('top' in fields ? 'w1' : 'page' in fields || isHere ? spots[at] : rand.pick(files))
        const csv = () => [names, ...rows.slice(0, _LATE).map(() => names.map(cell))].map((it) => it.join(',')).join('\n')
        const _BY: Record<string, () => any> = {
                page: () => page,
                parent: () => (isFile ? rand.pick(dirs) : rand.below(3) ? rand.pick(Object.keys(tables)) : ''),
                row: () => rand.pick(rows)?.[0],
                col: () => (isFresh && !('kind' in fields && 'text' in fields) ? _new(cols) : one()),
                cells: () => Object.fromEntries(names.map((it) => [it, cell()])),
                before: () => rand.pick('col' in fields ? cols : name.includes('page') ? Object.keys(tables) : spots),
                by: () => rand.pick(['_id', ...cols]),
                id: _id,
                target: () => rand.pick(name.includes('wrap') ? spots.filter((it, nth) => nth !== at && it.split(':').length === 2 && !spots.some((on) => on.startsWith(`${it}:`))) : spots.filter((_, nth) => nth !== at)),
                kind: () => 'folder',
                style: () => rand.pick(['1', '2', '3']),
                url: () => (rand.below(4) ? 'https://example.com/' : rand.word()),
                container: () => rand.pick(boxesOf(tree, page)),
                x: one,
                name: () => (isFile && files.length > 0 && rand.below(3) === 0 ? rand.pick(files).split('/').filter(Boolean).pop() : _new(name.includes('page') ? Object.keys(tables) : cols)),
                dir: () => rand.pick(dirs),
                path: () => rand.pick(files),
                equal: () => (rand.below(2) ? null : [one() ?? '_id', word()]),
                view: () => ({ by: one() ?? '_id', desc: rand.below(2) === 0, search: rand.below(3) ? '' : word(), scan: cols, ...(rand.below(2) ? { top: 1, skip: 0, to: 1 + rand.below(3) } : {}) }),
                marks: () => (rand.below(2) ? [[0, 1 + rand.below(3), ...rand.pick(Object.entries(_WORN))]] : []),
                was: () => ({ text: rand.word() }),
                looks: () => [[0, 0, 'fill', '#fde68a'], [0, 0, 0, 1, 'bold', '1']],
                cols: () => (names.length > 0 ? names : undefined),
        }
        const _listed = (one: () => any) => {
                const list = [...new Set(Array.from({ length: 1 + rand.below(4) }, one))]
                if (list.includes(undefined)) return
                return rand.below(2) ? list[0] : list
        }
        const _TYPED: Record<string, (field: string, all: string[]) => any> = {
                word: (field) => (field === 'text' && name.includes('csv') ? csv() : field === 'text' && name.includes('sql') ? _QUERY : _WHEN.includes(field) ? _DATE : rand.word()),
                count: (field) => (field === 'vol' ? rand.below(11) / 10 : field === 'at' ? rand.below(rows.length + 1) : 1 + rand.below(12)),
                flag: () => rand.below(2) === 0,
                words: () => names,
                table: () => Array.from({ length: 1 + rand.below(3) }, () => names.map(cell)),
                grid: () => [names.map(() => rand.word()), names.map(() => '')],
                items: () => Array.from({ length: 1 + rand.below(3) }, () => rand.pick(itemsOf(tree))).filter(Boolean),
                site: () => FAR,
                none: () => null,
                part: (_, all) => {
                        const key = all.includes('text') && rand.below(2) ? 'text' : rand.pick(all)
                        return { [key]: rand.below(6) === 0 && key !== 'text' ? null : _PARTS[key] ? _TYPED[_PARTS[key]](key, all) : _BY[key]?.() ?? rand.word() }
                },
                spots: () => spots.filter(() => rand.below(2) === 0).map((id) => ({ id, start: rand.below(12), span: 1 + rand.below(12) })),
                skip: (field) => (_WHEN.includes(field) ? _DATE : field === 'names' && names.length > 0 ? { [names.at(-1)!]: _new(cols) } : {}),
                many: (field) => _listed(field === 'cols' ? one : (_BY[field] ?? word)),
        }
        const _of = (field: string, type: string) => {
                const [kind, all] = type.includes(':') ? [type.split(':')[0], JSON.parse(type.slice(type.indexOf(':') + 1))] : [type, []]
                if (kind === 'one') return rand.pick(all.flatMap((it: string) => (it === 'updated' ? [it, it, it, it] : [it])))
                const isCount = (kind === 'count' && field !== 'row') || kind === 'many'
                return Object.hasOwn(_BY, field) && !isCount ? _BY[field]() : _TYPED[kind](field, all)
        }
        const other = _EITHER.every((it) => fields[it]?.startsWith('?')) ? rand.pick(_EITHER) : ''
        const isTaken = (it: string) => !fields[it].startsWith('?') || _OFTEN.includes(it) || (it === 'name' && 'value' in fields) || rand.below(3) === 0
        const taken = Object.keys(fields).filter((it) => it !== other && isTaken(it))
        return _fitted(Object.fromEntries(taken.map((it) => [it, _of(it, fields[it].replace('?', ''))])), fields, rand)
}

export const drawn = (form: Form, facts: Facts, rand: Rand, isWild = false): Json | null => {
        const made = _drawn(form, facts, rand)
        const lost = Object.keys(made).filter((it) => made[it] === undefined)
        const isLone = 'row' in form.fields && !('rows' in form.fields) && !Object.values(facts.tables).some(({ rows }) => rows.length > 0)
        if (!isWild && (isLone || lost.some((it) => !form.fields[it].startsWith('?')))) return null
        const wild = lost.filter((it) => !form.fields[it].startsWith('?')).map((it) => [it, form.fields[it] === 'count' ? 999 : 'none'])
        return { ...Object.fromEntries(Object.entries(made).filter(([it]) => !lost.includes(it))), ...Object.fromEntries(wild) }
}
