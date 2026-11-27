import { PENDING } from '@ai-ax/test-share'
import { boot } from '@ai-ax/test-compiler-plan-act-boot'
import { flushing, landing } from '@ai-ax/test-compiler-plan-act-save'
import { R, V, call, dumped, hash, jump, label, m, mirrored, mute, op, open, put, r, read, twice, when } from '@ai-ax/test-compiler-plan-share'
import type { Item } from '@ai-ax/test-compiler-plan-share'

const _settled = (end: string): Item[] => [
        put(R.io, op('tally', V.store, V.node, V.actor)),
        put(R.bad, op('smell', r(R.out, 'error'))),
        put(R.at, op('say', 0)),
        when([m(V.owner, '.sync'), '=', true], end),
        when([r(R.out, 'error'), '!=', PENDING], end),
        when([r(R.io, 'fail'), '=', 0], `${end}.torn`),
        ...mirrored(r(R.form)),
        put(R.d1, op('digest', V.mirror)),
        put(R.d2, op('digest', V.twinMirror)),
        jump(end),
        label(`${end}.torn`),
        ...read(R.dump, R.now, `${end}.read`, V.owner),
        ...dumped(V.ownerRef, R.tmp, R.pend),
        when([r(R.now), '!=', r(R.pend)], end),
        ...mirrored(r(R.form)),
        ...dumped(V.ownerRef, R.tmp, R.pend),
        put(R.at, op('say', 1)),
        op('mark', 'fault:applied'),
]

const _SEND: Item[] = [
        ...open('act.end'),
        put(R.a, call(V.node, V.vm, 'compile', V.payload)),
        put(R.b, call(V.node, V.vm, 'compile', V.payload)),
        hash(R.ha, r(R.a)),
        hash(R.hb, r(R.b)),
        op('span', V.node),
        mute(op('cast', V.node, V.vm, 'apply', V.payload)),
        op('push', [V.node, '.sent'], V.payload),
        op('set', [V.node, '.loose'], V.mode),
        when([V.lag, '>', 0], 'act.end'),
        mute(op('pause', V.lag)),
        label('act.end'),
]

const _AUDIT: Item[] = [
        ...open('act.end'),
        ...twice(R.fit, 'verify', 'audit.fit'),
        ...read(R.dump, R.sum, 'audit.read'),
        ...dumped(V.ref, R.tmp, R.pend),
        put(R.diff, op('differ', r(R.dump, 'ok'), r(R.tmp, 'ok'))),
        put(R.d1, op('digest', V.mirror)),
        put(R.d2, op('digest', V.twinMirror)),
        label('act.end'),
]

const _KILL: Item[] = [op('span', V.node), mute(op('kill', V.node)), mute(op('kill', V.twin)), put(R.io, op('tally', V.store, V.node, V.actor))]

export const act: Record<string, Item[]> = {
        boot,
        kill: _KILL,
        send: _SEND,
        recv: [put(R.form, op('shift', [V.node, '.sent'])), ...open('act.end'), when([r(R.form), '!=', ''], 'act.end'), put(R.out, op('settle', V.node)), ..._settled('act.end'), label('act.end')],
        flushing,
        landing,
        audit: _AUDIT,
        settle: [...open('act.end'), ...read(R.dump, R.sum, 'settle.read', V.owner), ...dumped(V.ownerRef, R.tmp, R.pend), label('act.end')],
        ask:[put(R.out, call(V.node, V.vm, 'apply', V.payload))],
        learn: [put(R.tmp, op('batch', V.node, 'compile', V.entries)), op('admit', ['forms/', V.kind, '/', V.vm], V.cases, r(R.tmp))],
        check: [],
        tick: [op('tick', V.seconds)],
        until: [op('until', V.end)],
        clock: [op('clock', V.at)],
        fail: [op('fail', V.store, V.verb, V.nth, V.key)],
        hold: [op('hold', V.store, V.verb, V.key)],
        release: [put(R.free, op('free', V.mode))],
        copy: [op('fork', V.store, V.name)],
        paste: [op('fork', V.name, V.store, V.keys)],
        note: [op('note', V.text)],
        mark: [op('mark', V.name)],
}
