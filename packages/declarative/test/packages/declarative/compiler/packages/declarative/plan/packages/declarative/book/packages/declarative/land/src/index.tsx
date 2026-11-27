import { PENDING } from '@ai-ax/test-share'
import { R, V, jump, label, m, ok, op, r, when } from '@ai-ax/test-compiler-plan-share'
import type { Item } from '@ai-ax/test-compiler-plan-share'

const _FRESH = [m(V.node, '.seen'), '=', r(R.ver)]

const _WAITED = { now: V.now, dirty: m(V.owner, '.dirty'), fed: null, wrote: r(R.io, 'wrote') }

const _CONFIRMED: Item[] = [
        op('join', [V.home, '.log'], m(V.node, '.keep')),
        op('set', [V.owner, '.tail'], []),
        op('set', [V.owner, '.wrote'], 0),
        op('set', [V.owner, '.dirty'], null),
        op('set', [V.home, '.tails'], [[]]),
        op('disarm', [V.node, ':idle']),
        op('disarm', [V.node, ':max']),
        op('set', [V.home, '.saved'], null),
        op('set', [V.home, '.firm'], null),
        when([m(V.owner, '.sync'), '=', true], 'book.end'),
        op('set', [V.home, '.saved'], [m(V.node, '.pend')]),
        op('set', [V.home, '.firm'], m(V.node, '.pend')),
]

export const landing: Item[] = [
        when([m(V.node, '.flying'), '=', true], 'book.end'),
        op('set', [V.node, '.flying'], false),
        op('bill', 'flush', r(R.io), r(R.ls)),
        op('bill', 'wait.save', _WAITED),
        when([m(V.owner, '.dirty'), '!=', null], 'land.calm'),
        op('set', [V.owner, '.dirty'], V.now),
        label('land.calm'),
        op('reach', r(R.io, 'faults')),
        op('reach', r(R.ls, 'shape')),
        op('bump', [V.home, '.version'], r(R.io, 'wrote')),
        when([r(R.io, 'wrote'), '>', 0], 'land.none'),
        op('set', [V.node, '.seen'], m(V.home, '.version')),
        label('land.none'),
        when([r(R.out, 'error'), '=', PENDING], 'land.done'),
        op('set', [V.owner, '.sync'], false),
        label('land.done'),
        when(ok(R.out), 'land.failed'),
        when([r(R.io, 'wrote'), '=', 0], 'land.wrote'),
        op('reach', [['flush:idle']]),
        when(_FRESH, 'book.end'),
        jump('land.kept'),
        label('land.wrote'),
        op('reach', [['flush:wrote']]),
        op('set', [V.node, '.seen'], m(V.home, '.version')),
        label('land.kept'),
        ..._CONFIRMED,
        jump('book.end'),
        label('land.failed'),
        op('reach', [['flush:error']]),
        op('set', [V.home, '.firm'], null),
        label('book.end'),
        op('say', r(R.out)),
]
