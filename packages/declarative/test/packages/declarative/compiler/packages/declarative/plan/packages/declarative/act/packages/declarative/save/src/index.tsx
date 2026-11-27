import { R, V, call, dumped, jump, label, m, mirrored, mute, op, open, probed, put, r, when } from '@ai-ax/test-compiler-plan-share'
import type { Item } from '@ai-ax/test-compiler-plan-share'

const _PENDING: Item[] = [
        when([V.isVolatile, '=', true], 'flushing.before'),
        ...probed(V.twinHome, R.tmp, R.firm, 'flushing.prior'),
        op('set', [V.home, '.saved'], [r(R.firm)]),
        label('flushing.before'),
        ...mirrored(V.flush),
        ...dumped(V.ref, R.tmp, R.pend),
        when([V.isVolatile, '=', true], 'flushing.plain'),
        ...probed(V.twinHome, R.tmp, R.pend, 'flushing.probe'),
        label('flushing.plain'),
        op('set', [V.node, '.pend'], r(R.pend)),
        op('set', [V.node, '.same'], false),
        when([m(V.home, '.firm'), '=', r(R.pend)], 'flushing.moved'),
        op('set', [V.node, '.same'], true),
        label('flushing.moved'),
]

const _KEPT: Item[] = [
        op('set', [V.node, '.keep'], m(V.owner, '.tail')),
        op('push', [V.node, '.keep'], [V.vm, V.flush]),
        when([m(V.owner, '.sync'), '=', true], 'flushing.blind'),
        op('push', [V.home, '.saved'], r(R.pend)),
        op('push', [V.home, '.tails'], m(V.node, '.keep')),
        jump('flushing.go'),
        label('flushing.blind'),
        op('set', [V.home, '.saved'], null),
        label('flushing.go'),
]

export const flushing: Item[] = [
        ...open('act.end'),
        when([V.flush, '!=', null], 'act.end'),
        ..._PENDING,
        ..._KEPT,
        op('span', V.node),
        mute(op('cast', V.node, V.vm, 'apply', V.flush)),
        put(R.tmp, op('park', V.node)),
        op('set', [V.node, '.flying'], true),
        when([r(R.tmp), '=', ''], 'act.end'),
        mute(op('free', 'arrive')),
        label('act.end'),
]

export const landing: Item[] = [
        when([m(V.node, '.flying'), '=', true], 'act.end'),
        put(R.out, op('settle', V.node)),
        put(R.io, op('tally', V.store, V.node, V.actor)),
        put(R.ls, op('list', V.store)),
        put(R.ver, op('bump', [V.home, '.version'], 0)),
        put(R.bad, op('smell', r(R.out, 'error'))),
        when([r(R.io, 'wrote'), '>', 0], 'act.end'),
        op('fork', V.home, V.probeHome),
        mute(op('kill', V.probe)),
        mute(op('boot', V.probe, V.kind)),
        put(R.probe, call(V.probe, V.vm, 'apply', V.load)),
        put(R.fit, call(V.probe, V.vm, 'verify')),
        ...dumped(V.probe, R.dump, R.sum),
        when([r(R.sum), '!=', m(V.node, '.pend')], 'act.end'),
        put(R.tmp, call(V.ref, V.vm, 'dump')),
        put(R.diff, op('differ', r(R.dump, 'ok'), r(R.tmp, 'ok'))),
        label('act.end'),
]
