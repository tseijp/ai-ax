import { NONE } from '@ai-ax/test-share'
import { R, V, call, dumped, fresh, jump, label, m, mute, ok, op, probed, put, r, read, when } from '@ai-ax/test-compiler-plan-share'
import type { Item } from '@ai-ax/test-compiler-plan-share'

const _STARTED: Item[] = [
        mute(op('boot', V.node, V.kind)),
        op('span', V.node),
        op('forget', V.node),
        put(R.out, op('say', NONE)),
        when([V.load, '!=', null], 'boot.came'),
        put(R.out, call(V.node, V.vm, 'apply', V.load)),
        label('boot.came'),
        put(R.io, op('tally', V.store, V.node, V.actor)),
        put(R.ls, op('list', V.store)),
        put(R.ver, op('bump', [V.home, '.version'], 0)),
        when([m('forms/', V.kind, '/', V.vm), '=', null], 'boot.known'),
        put(R.form, call(V.node, V.vm, 'forms')),
        op('set', ['forms/', V.kind, '/', V.vm], r(R.form, 'ok')),
        label('boot.known'),
]

const _DURABLE: Item[] = [
        when([V.isVolatile, '=', true], 'boot.firm'),
        when([V.hasHome, '=', true], 'boot.firm'),
        ...probed(V.twinHome, R.tmp, R.mate, 'boot.mate'),
        ...probed(V.home, R.tmp, R.firm, 'boot.self'),
        label('boot.firm'),
]

const _MATED: Item[] = [
        op('fork', V.home, V.twinHome),
        op('fork', V.homeMirror, V.twinHomeMirror),
        ...fresh(V.twin, 'boot.mated'),
        when([V.hasTwin, '=', true], 'boot.alone'),
        ...dumped(V.twin, R.dump, R.sum),
        jump('boot.seen'),
        label('boot.alone'),
        ...read(R.dump, R.sum, 'boot.read'),
        label('boot.seen'),
]

const _REPLAYED: Item[] = [
        put(R.at, op('find', m(V.home, '.saved'), r(R.sum))),
        put(R.tmp, op('pick', m(V.home, '.tails'), r(R.at))),
        op('join', [V.home, '.log'], r(R.tmp)),
        when([V.hasPure, '=', true], 'act.end'),
        ...dumped(V.pure, R.tmp, R.pure),
        when([r(R.pure), '!=', r(R.sum)], 'act.end'),
        op('fork', '', V.pureHome),
        ...fresh(V.pure, 'boot.blank'),
        mute(op('batch', V.pure, 'apply', m(V.home, '.log'))),
        ...dumped(V.pure, R.tmp, R.pure),
        put(R.diff, op('differ', r(R.dump, 'ok'), r(R.tmp, 'ok'))),
]

export const boot: Item[] = [..._STARTED, when(ok(R.out), 'act.end'), ..._DURABLE, ..._MATED, ..._REPLAYED, label('act.end')]
