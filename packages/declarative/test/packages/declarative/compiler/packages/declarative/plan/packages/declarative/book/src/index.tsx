import { PENDING } from '@ai-ax/test-share'
import { boot } from '@ai-ax/test-compiler-plan-book-boot'
import { landing } from '@ai-ax/test-compiler-plan-book-land'
import { R, V, jump, label, m, ok, op, open, r, when } from '@ai-ax/test-compiler-plan-share'
import type { Item } from '@ai-ax/test-compiler-plan-share'

const _ENTRY = [V.vm, r(R.form)]

const _FLUSH = [['flushing', V.owner], ['landing', V.owner]]

const _WAITED = { now: V.now, dirty: m(V.owner, '.dirty'), fed: m(V.owner, '.fed'), wrote: 0 }

const _RECV: Item[] = [
        ...open('book.end'),
        when([r(R.form), '!=', ''], 'book.end'),
        op('learn', V.vm, r(R.form), r(R.out)),
        op('bill', 'feed', r(R.io)),
        op('reach', r(R.io, 'faults')),
        when([r(R.out, 'error'), '=', PENDING], 'recv.done'),
        op('set', [V.owner, '.sync'], false),
        op('reach', [['feed:pending']]),
        jump('book.end'),
        label('recv.done'),
        when([r(R.at), '=', 0], 'recv.push'),
        when(ok(R.out), 'recv.skip'),
        op('reach', [['feed:ok']]),
        label('recv.push'),
        op('bump', [V.owner, '.wrote'], 1),
        op('push', [V.owner, '.tail'], _ENTRY),
        when([V.saves, '=', true], 'recv.skip'),
        op('bill', 'wait.feed', _WAITED),
        op('set', [V.owner, '.dirty'], V.now),
        op('set', [V.owner, '.fed'], V.now),
        op('alarm', [V.owner, ':idle'], V.idle, _FLUSH, 'reset'),
        op('alarm', [V.owner, ':max'], V.max, _FLUSH, 'keep'),
        label('recv.skip'),
        when([V.evict, '>', 0], 'recv.stay'),
        op('alarm', [V.owner, ':evict'], V.evict, [['kill', V.owner]], 'reset'),
        label('recv.stay'),
        when([r(R.io, 'fail'), '>', 0], 'book.end'),
        when([m(V.owner, '.sync'), '=', true], 'book.end'),
        when([r(R.now), '!=', r(R.pend)], 'book.end'),
        op('set', [V.owner, '.sync'], false),
        label('book.end'),
        op('say', r(R.out)),
]

const _RELEASE: Item[] = [
        when([r(R.free), '!=', ''], 'book.end'),
        op('reach', [['release:', V.mode]]),
        when([r(R.free, 'isApplied'), '=', true], 'book.end'),
        when([r(R.free, 'isAlive'), '=', false], 'book.end'),
        op('bump', [r(R.free, 'store'), '.version'], 1),
        label('book.end'),
]

const _KILL: Item[] = [
        op('bill', 'wait.end', { now: V.now, dirty: null, fed: m(V.node, '.fed'), wrote: 0 }),
        op('bill', 'feed', r(R.io)),
        op('bump', [V.store, '.version'], r(R.io, 'wrote')),
        when([r(R.io, 'wrote'), '>', 0], 'kill.calm'),
        op('set', [V.owner, '.seen'], m(V.store, '.version')),
        label('kill.calm'),
        op('set', [V.node, '.open'], false),
        op('set', [V.node, '.flying'], false),
        op('set', [V.node, '.dirty'], null),
        op('set', [V.node, '.fed'], null),
        op('disarm', [V.node, ':']),
        op('reach', [['kill']]),
]

export const book: Record<string, Item[]> = {
        boot,
        kill: _KILL,
        recv: _RECV,
        landing,
        settle: [...open('book.end'), when([m(V.owner, '.sync'), '=', true], 'book.end'), when([r(R.sum), '!=', r(R.pend)], 'book.end'), op('set', [V.owner, '.sync'], false), op('reach', [['crowd:diverged']]), label('book.end')],
        release: _RELEASE,
        ask: [op('say', r(R.out))],
        fail: [op('reach', [['armed:', V.verb]])],
        hold: [op('reach', [['armed:hold']])],
}
