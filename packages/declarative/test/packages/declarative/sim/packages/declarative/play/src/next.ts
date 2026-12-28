import { bentOf } from '@ai-ax/test-sim-play-model'
import { drawnOf } from '@ai-ax/test-sim-play-shelf'
import { drawn } from './pick.ts'
import { createRand, walkOf } from './rand.ts'
import { written } from './write.ts'
import type { Facts, Form, Move, Region } from './types.ts'

const _EVENT = 5

const _WILD = 12

const _TRIES = 12

const _DICE = 8

const _HALF = 32

const _PAIRS = 8

const _HEAVY = ['page', 'row', 'col', 'rows', 'cells', 'name', 'patch']

const _KINDS: Record<string, string[]> = { none: ['flush', 'rest', 'sleep', 'sleep', 'away', 'away'], restart: ['rest', 'sleep', 'sleep', 'away', 'away', 'restart'], crash: ['flush', 'rest', 'sleep', 'crash'], fault: ['fault', 'rest', 'flush', 'away'] }

export const PICKS = /^(pick|select|open|set)_/

// @NOTE rename は他の key の中の名前も変更するので、key ごとに比較する pair には入れず、cross で確認する
const _RIVAL = /^rename_(page|column)$/

const _NEAR: Record<string, RegExp> = { sleep: PICKS, guest: /^(rename|remove|publish|unpublish|patch_field|copy_page)/ }

const _move = (kind: string, node = 0, form = '', input: any = {}): Move => ({ kind, node, form, input })

// @NOTE simulation の最後に毎回実行する手順。公開してから page と file をゴミ箱へ移し、undo と redo の間にも公開して、published object が残らないことを link で確認する
const _ENDS = [['publish', 'page'], ['patch_page', 'trash'], ['undo_edit', ''], ['publish', 'page'], ['redo_edit', ''], ['publish', 'page'], ['patch_page', 'back'], ['publish', 'page'], ['trash_page', 'page'], ['trash_page', 'off'], ['publish', 'page'], ['remove_page', 'page'], ['undo_edit', ''], ['publish', 'page'], ['remove_file', 'own'], ['undo', ''], ['publish', 'page'], ['redo', ''], ['remove_file', 'own'], ['remove_file', 'own'], ['publish', 'page']]

export const ENDS = _ENDS.length

export const ended = (forms: Form[], { tables, own }: Facts, at: number): Move | null => {
        const [name, kind] = _ENDS[at]
        const form = forms.find((it) => it.name === name)
        const [page] = Object.keys(tables)
        const input: Record<string, any> = { '': {}, page: form && 'page' in form.fields ? page && { page } : {}, trash: page && { page, patch: { trashed: true } }, back: page && { page, patch: { trashed: null } }, off: page && { page, on: false }, own: own && { id: own } }
        return form && input[kind] ? _move('edit', 0, name, input[kind]) : null
}

const _weighed = (forms: Form[]) => forms.flatMap((form) => Array<Form>(1 + 2 * _HEAVY.filter((it) => it in form.fields).length).fill(form))

const _walked = ({ seed, turns }: Region, at: number, forms: Form[]) => (seed & _HALF ? forms[walkOf((Math.floor(seed / _HALF / 2) * _HALF + (seed % _HALF)) * (turns - 1) + at, forms.length)] : undefined)

export const next = (region: Region, at: number, count: number, forms: Form[], facts: Facts, isReady = false): Move[] => {
        const { seed, text, event } = region
        const rand = createRand(seed * 10007 + at, text)
        const walked = _walked(region, at, forms)
        const some = facts.tree.published && event !== 'fault' ? [..._KINDS[event], 'guest', 'guest'] : _KINDS[event]
        const kinds = seed & _HALF ? ['sleep'] : some
        const kind = rand.below(_EVENT) === 0 ? rand.pick(kinds) : 'edit'
        const [isEdit, isSlept] = [kind === 'edit', kind === 'sleep']
        if (!isEdit && !isSlept && kind !== 'guest') return [_move(kind)]
        const own = forms.filter((it) => !it.isBare)
        const calm = own.filter(({ name }) => !_RIVAL.test(name))
        const dice = isEdit && count > 1 ? (walked ? at : rand.below(_PAIRS)) % _PAIRS : _PAIRS
        const [mates, rivals] = dice ? [own, own.filter((it) => !calm.includes(it))] : [calm, _weighed(calm)]
        const mine = dice < 2 && rivals.length > 0 ? (walked ?? rand.pick(_weighed(mates))) : undefined
        const both = mine && mates.includes(mine) ? [mine, rand.pick(rivals)].map((form, node) => _move(dice ? 'cross' : 'pair', node, form.name, drawn(form, facts, rand))) : []
        if (both.length > 0 && both.every((it) => it.input)) return both
        const texts = rand.below(8) === 0 && isEdit && !walked ? written(facts, forms, rand, count > 1 ? [0, 1] : [-1, 0]) : []
        if (texts.length > 0) return texts
        const named = isEdit || rand.below(4) === 0 ? [] : forms.filter(({ name }) => _NEAR[kind].test(name))
        const [heavy, node, isWild] = [named.length > 0 ? named : _weighed(forms), rand.below(count + 1) - 1, rand.below(_WILD) === 0 && isEdit && !walked]
        for (let left = _TRIES; left > 0; left--) {
                const form = walked ?? rand.pick(heavy)
                const [dice, words] = [Array.from({ length: _DICE }, () => rand.below(1000) / 1000), Array.from({ length: 4 }, rand.word)]
                const made: any = (isWild ? null : drawnOf(form.name, facts, dice, words)) ?? drawn(form, facts, rand, isWild)
                if (made) return [_move(kind, node, form.name, isWild ? made : bentOf(form.name, made, facts.tree, dice))]
        }
        const ready = walked && !isReady ? forms.find((it) => it.name === 'add_row') : undefined
        const row = ready && drawn(ready, facts, rand)
        return [row ? _move('ready', 0, ready.name, row) : _move('flush')]
}
