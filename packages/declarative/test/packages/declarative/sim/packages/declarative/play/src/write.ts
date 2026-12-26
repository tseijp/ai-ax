import { heldOf, isMixed, shownOf } from './rule.ts'
import type { createRand } from './rand.ts'
import type { Facts, Form, Json, Write } from './types.ts'

type Rand = ReturnType<typeof createRand>

interface Text {
        form: string
        rows?: string[][]
        spot: Record<string, any>
        text: string
        marks: Json[]
        looks?: any[][]
        raw?: string
}

const _ITEM = /^pages\/(.+)\/sections\/([^/]+)\/grid\/([^/]+)(?:\/items\/([^/]+))?$/

const _celled = (it: Text, rows: any[][]): Text[] => rows.flatMap((cells, y) => cells.map((text, x) => ({ ...it, rows, spot: { ...it.spot, cell: `${y}/${x}` }, text: String(text ?? '') })))

const _textsOf = ({ tree, tables }: Facts): Text[] => {
        const items = Object.keys(tree).filter((key) => _ITEM.test(key) && ['text', 'table'].includes(tree[key].kind)).flatMap((key) => {
                const [, page, ...ids] = key.match(_ITEM)!
                const one = { form: 'patch_item', spot: { page, id: ids.filter(Boolean).join(':') }, text: tree[key].text ?? '', marks: tree[key].marks ?? [] }
                return tree[key].kind === 'table' ? _celled(one, tree[key].rows ?? []) : [one]
        })
        const cells = Object.entries(tables).flatMap(([page, { cols, rows, looks }]) => rows.flatMap((row) => cols.map((col, at) => ({ form: 'set_cell', looks, spot: { page, row: row[0], col }, raw: String(row[at + 1] ?? ''), text: shownOf(looks, col, String(row[at + 1] ?? '')), marks: [] }))))
        return [...items, ...cells]
}

const _isOn = (it: Text, { form, spot }: Write) => it.form === form && Object.keys(spot).every((key) => it.spot[key] === spot[key])

const _heldOf = ({ looks = [], spot }: Text, text: string) => String(heldOf(looks, spot.col, text) ?? '')

export const textAt = (facts: Facts, on: Write) => _textsOf(facts).filter((it) => _isOn(it, on)).map((it) => _heldOf(it, it.text))[0] ?? ''

export const isWithin = (text: string, word: string) => [...text].reduce((left, it) => (left[0] === it ? left.slice(1) : left), [...word]).length === 0

const _cut = (text: string, at: number) => [[...text].slice(0, at).join(''), [...text].slice(at).join('')]

const _inputOf = ({ form, spot: { cell, ...spot }, text, raw = text, marks, rows }: Text, at: number, word: string) => {
        const [y, x] = (cell ?? '').split('/').map(Number)
        const made = rows?.map((cells, row) => cells.map((it, col) => (row === y && col === x ? _cut(text, at).join(word) : it)))
        if (made) return { ...spot, patch: { rows: made }, was: { rows } }
        const head = _cut(text, at)[0].length
        const worn = { text: _cut(text, at).join(word), marks: [...marks, [head, head + word.length, 'bold', '1']] }
        return { ...spot, ...(form === 'set_cell' ? worn : { patch: worn }), was: { text: raw, marks } }
}

export const written = (facts: Facts, forms: Form[], rand: Rand, nodes: number[], on?: Write): Write[] => {
        const known = _textsOf(facts).filter((it) => (on ? _isOn(it, on) : forms.some(({ name }) => name === it.form)))
        if (known.length === 0) return []
        const one = rand.pick(known)
        const near = known.filter((it) => it.rows && it.spot.page === one.spot.page && it.spot.id === one.spot.id)
        const both = [one, near.length > 0 && rand.below(2) ? rand.pick(near) : one]
        return [`<${rand.below(900)}>`, `[${rand.below(900)}]`].map((word, nth) => {
                const [own, at] = [both[nth], rand.below([...both[nth].text].length + 1)]
                return { kind: 'write', node: nodes[nth], form: own.form, input: _inputOf(own, at, word), spot: own.spot, word, alone: _heldOf(own, _cut(own.text, at).join(word)), isWhole: own.form === 'set_cell' && !isMixed(own.looks ?? [], own.spot.col) }
        })
}
