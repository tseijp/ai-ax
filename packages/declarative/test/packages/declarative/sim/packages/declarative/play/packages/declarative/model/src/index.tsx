export { bentOf } from './bend.ts'
export { namedOf, saidOf } from './name.ts'
export { rowOf } from './row.ts'
export { stacked } from './shape.ts'
export { boxesOf, itemsOf, spotsOf } from './spot.ts'
export { keptOf, oddOf, openOf, stateOf } from './state.ts'

import { knownOf, plainOf, shapeOf } from './shape.ts'
import { widthsOf } from './wide.ts'
import type { Item, Section } from './shape.ts'

type Json = number | string | boolean | null | Json[] | { [k: string]: Json }

type Key = [sid: string, gid?: string, kid?: string]

type Model = (all: Section[], key: Key, input: Record<string, any>) => Section[]

const _NEW = '+'

const _partsOf = (key: string) => key.split(':') as Key

const _lastOf = (key = '') => key.split(':').pop()

const _homeOf = (key = '') => key.split(':').slice(0, -1).join(':')

const _within = (all: Section[], sid: string, change: (items: Item[]) => Item[]) => all.map((it) => (it.id === sid ? { ...it, items: change(it.items) } : it))

const _grouped = (all: Section[], [sid, gid]: Key, change: (kids: Item[]) => Item[]) => _within(all, sid, (items) => items.map((it) => (it.id === gid ? { ...it, kids: change(it.kids ?? []) } : it)))

const _found = (all: Section[], [sid, gid, kid]: Key): Item => {
        const item = all.find(({ id }) => id === sid)!.items.find(({ id }) => id === gid)!
        return kid ? item.kids!.find(({ id }) => id === kid)! : item
}

const _without = (all: Section[], key: Key) => {
        const [sid, gid, kid] = key
        return kid ? _grouped(all, key, (kids) => kids.filter(({ id }) => id !== kid)) : _within(all, sid, (items) => items.filter(({ id }) => id !== gid))
}

const _tidy = (all: Section[], [sid, gid, kid]: Key) => {
        const loose = (it: Item) => (kid && it.id === gid && it.kids!.length < 2 ? it.kids! : [it])
        return _within(all, sid, (items) => items.flatMap(loose)).filter(({ id, items }) => id !== sid || items.length > 0)
}

const _before = <T extends { id: string }>(list: T[], id: string | undefined, more: T[]) => {
        const at = list.findIndex((it) => it.id === id)
        return at < 0 ? [...list, ...more] : [...list.slice(0, at), ...more, ...list.slice(at)]
}

const _after = <T extends { id: string }>(list: T[], id: string, more: T[]) => list.flatMap((it) => (it.id === id ? [it, ...more] : [it]))

const _moved: Model = (all, key, { container, before }) => {
        const [item, own] = [_found(all, key), _homeOf(key.join(':'))]
        const to = _partsOf(_homeOf(before) || container || own)
        const base = _without(all, key)
        const made = to[1] ? _grouped(base, to, (kids) => _before(kids, _lastOf(before), item.kids ?? [item])) : _within(base, to[0], (items) => _before(items, _lastOf(before), [item]))
        return to.join(':') === own ? made : _tidy(made, key)
}

const _wrapped: Model = (all, key, { target, side }) => {
        const [item, [to, eid]] = [_found(all, key), _partsOf(target)]
        const moved = item.kids ?? [item]
        const paired = (it: Item) => ({ id: _NEW, body: '', span: 0, kids: side === 'top' ? [...moved, it] : [it, ...moved] })
        return _tidy(_within(_without(all, key), to, (items) => items.map((it) => (it.id === eid ? paired(it) : it))), key)
}

const _copied: Model = (all, key) => {
        const [item, [sid, , kid]] = [_found(all, key), key]
        return kid ? _grouped(all, key, (kids) => _after(kids, kid, [item])) : _after(all, sid, [{ id: _NEW, items: [item] }])
}

const _shifted: Model = (all, [sid], { before = '' }) => (_partsOf(before)[0] === sid ? all : _before(all.filter(({ id }) => id !== sid), _partsOf(before)[0], all.filter(({ id }) => id === sid)))

const _MODELS: Record<string, Model> = {
        move_item: _moved,
        place_item: (all, key, { container, before, start }) => !(container || before || key[2] || start >= 0) ? all : _moved(all, key, { container: _partsOf(before || container || key[0])[0] }),
        wrap_item: _wrapped,
        copy_item: _copied,
        move_section: _shifted,
        eject_item: (all, key, { before = '' }) => _tidy(_before(_without(all, key), _partsOf(before)[0], [{ id: _NEW, items: [_found(all, key)] }]), key),
        copy_section: (all, [sid]) => _after(all, sid, all.filter(({ id }) => id === sid)),
        remove_item: (all, key) => _tidy(_without(all, key), key),
        remove_section: (all, [sid]) => all.filter(({ id }) => id !== sid),
}

const _fullOf = (all: Section[], id: string) => {
        const keys = all.flatMap(({ id: sid, items }) => items.flatMap((it) => [it, ...(it.kids ?? []).map((kid) => ({ id: `${it.id}:${kid.id}` }))].map((one) => `${sid}:${one.id}`)))
        return id.includes(':') || all.some((it) => it.id === id) ? id : (keys.find((it) => it.endsWith(`:${id}`)) ?? id)
}

const _countOf = (all: Section[], home = '') => all.filter(({ id }) => !home || id === home).flatMap(({ items }) => items.flatMap((it) => [it, ...(it.kids ?? [])])).length

const _ADDS = ['add_item', 'add_field', 'add_chart', 'add_block', 'add_section', 'paste_items']

export const modelOf = (form: string, input: Record<string, any>, was: Record<string, any>, now: Record<string, any>): [want: Json, found: Json] | null => {
        const [isAdd, page] = [_ADDS.includes(form), input.page ?? was.page]
        if (!isAdd && !Object.hasOwn(_MODELS, form)) return null
        const [old, made] = [was, now].map((tree) => shapeOf(tree, page))
        const [all, known] = [made, isAdd ? knownOf(made, old) : made].map((it) => JSON.stringify(plainOf(it)))
        const [had, has] = [old, made].map((it) => _countOf(it, _partsOf(input.container ?? '')[0]))
        if (isAdd) return [[JSON.stringify(plainOf(old)), true, true], [known, known !== all, has > had]]
        const id = _fullOf(old, input.id)
        const [key, isSelf] = [_partsOf(id), form === 'move_item' && input.before === id]
        const placed = form === 'place_item' ? _partsOf(input.before || input.container || id)[0] : ''
        const loose = input.container || input.before || input.start >= 0 || key[2] ? placed : ''
        const wide = placed ? widthsOf(old, made, [placed, _lastOf(id)!], _found(old, key), input) : [[], []]
        return isSelf ? [plainOf(old), plainOf(made)] : [[plainOf(_MODELS[form](old, key, input), loose), wide[0]], [plainOf(made, loose), wide[1]]]
}
