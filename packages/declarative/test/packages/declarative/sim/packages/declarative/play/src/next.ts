import { bentOf } from '@ai-ax/test-sim-play-model'
import { drawnOf } from '@ai-ax/test-sim-play-shelf'
import { drawn } from './pick.ts'
import { createRand } from './rand.ts'
import { written } from './write.ts'
import type { Facts, Form, Move, Region } from './types.ts'

const _EVENT = 5

const _WILD = 12

const _TRIES = 12

const _DICE = 8

const _HEAVY = ['page', 'row', 'col', 'rows', 'cells', 'name', 'patch']

const _KINDS: Record<string, string[]> = { none: ['flush', 'sleep', 'sleep', 'away', 'away'], restart: ['sleep', 'sleep', 'away', 'away', 'restart'], crash: ['flush', 'sleep', 'crash'], fault: ['fault', 'flush', 'away'] }

export const PICKS = /^(pick|select|open|set)_/

const _move = (kind: string, node = 0, form = '', input: any = {}): Move => ({ kind, node, form, input })

const _weighed = (forms: Form[]) => forms.flatMap((form) => Array<Form>(1 + 2 * _HEAVY.filter((it) => it in form.fields).length).fill(form))

export const next = ({ seed, text, event }: Region, at: number, count: number, forms: Form[], facts: Facts): Move[] => {
        const rand = createRand(seed * 10007 + at, text)
        const kind = rand.below(_EVENT) === 0 ? rand.pick(_KINDS[event]) : 'edit'
        const isSlept = kind === 'sleep'
        if (kind !== 'edit' && !isSlept) return [_move(kind)]
        const cell = isSlept ? undefined : forms.find((it) => it.name === 'set_cell')
        const both = cell && count > 1 && rand.below(8) === 0 ? [0, 1].map((node) => _move('pair', node, cell.name, drawn(cell, facts, rand))) : []
        if (both.length > 0 && both.every((it) => it.input)) return both
        const texts = rand.below(8) === 0 && !isSlept ? written(facts, forms, rand, count > 1 ? [0, 1] : [-1, 0]) : []
        if (texts.length > 0) return texts
        const named = isSlept && rand.below(2) > 0 ? forms.filter(({ name }) => PICKS.test(name)) : []
        const [heavy, node, isWild] = [named.length > 0 ? named : _weighed(forms), rand.below(count + 1) - 1, rand.below(_WILD) === 0 && !isSlept]
        for (let left = _TRIES; left > 0; left--) {
                const form = rand.pick(heavy)
                const [dice, words] = [Array.from({ length: _DICE }, () => rand.below(1000) / 1000), Array.from({ length: 4 }, rand.word)]
                const made: any = (isWild ? null : drawnOf(form.name, facts, dice, words)) ?? drawn(form, facts, rand, isWild)
                if (made) return [_move(kind, node, form.name, isWild ? made : bentOf(form.name, made, facts.tree, dice))]
        }
        return [_move('flush')]
}
