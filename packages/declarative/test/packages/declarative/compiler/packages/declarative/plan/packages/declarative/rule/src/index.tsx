import { PENDING } from '@ai-ax/test-share'
import { R, V, check, hash, jump, label, m, ok, op, open, put, r, when } from '@ai-ax/test-compiler-plan-share'
import type { Item } from '@ai-ax/test-compiler-plan-share'

const _FRESH = [m(V.node, '.seen'), '=', r(R.ver)]

const _SAME = 'the store holds the same bytes as the store of the twin'

const _BOOT: Item[] = [
        when([r(R.io, 'fail'), '=', 0], 'boot.hurt'),
        check('available', ok(R.out), 'boot resolves when no fault was injected', r(R.out, 'error')),
        label('boot.hurt'),
        when(ok(R.out), 'rule.end'),
        check('count', [r(R.io, 'wrote'), '=', 0], 'boot does not write to the store', r(R.io)),
        check('count', [r(R.io, 'repeat'), '=', 0], 'boot does not read the same range twice', r(R.io)),
        when([V.bootMax, '>=', 0], 'boot.free'),
        check('count', [r(R.io, 'get'), '<=', V.bootMax], 'boot stays within the declared limit of GET', r(R.io)),
        label('boot.free'),
        when([V.hasHome, '=', true], 'boot.first'),
        when([m(V.home, '.saved'), '!=', null], 'boot.first'),
        when([V.isVolatile, '=', true], 'boot.plain'),
        when([m(V.node, '.sync'), '!=', false], 'boot.first'),
        put(R.tmp, op('has', m(V.home, '.saved'), r(R.firm))),
        when([r(R.firm), '=', r(R.mate)], 'boot.judge'),
        put(R.tmp, op('say', true)),
        label('boot.judge'),
        check('atomic', [r(R.tmp), '=', true], 'what boots from the store alone equals the store of the fault-free world or a save in flight', [r(R.firm), r(R.mate), m(V.home, '.saved')]),
        jump('boot.first'),
        label('boot.plain'),
        put(R.tmp, op('has', m(V.home, '.saved'), r(R.sum))),
        check('atomic', [r(R.tmp), '=', true], 'what boots equals a confirmed save or a save in flight', [r(R.sum), m(V.home, '.saved')]),
        label('boot.first'),
        when([V.hasPure, '=', true], 'rule.end'),
        check('replay', [r(R.sum), '=', r(R.pure)], 'what boots equals an instance that was given the same inputs without the store', r(R.diff)),
        label('rule.end'),
]

const _RECV: Item[] = [
        ...open('rule.end'),
        when([r(R.form), '!=', ''], 'rule.end'),
        check('available', [r(R.out, 'error'), '!=', PENDING], 'a call resolves', r(R.form)),
        check('robust', [r(R.bad), '=', false], 'no internal exception reaches the caller', r(R.out, 'error')),
        when([V.feedMax, '>=', 0], 'recv.loose'),
        check('count', [r(R.io, 'wrote'), '<=', V.feedMax], 'an input other than a save stays within the declared limit of PUT', r(R.io)),
        label('recv.loose'),
        when([m(V.owner, '.sync'), '=', true], 'rule.end'),
        when([r(R.out, 'error'), '!=', PENDING], 'rule.end'),
        when([r(R.io, 'fail'), '=', 0], 'recv.torn'),
        when([V.hasTwin, '=', true], 'recv.alone'),
        when([m(V.node, '.loose'), '=', ''], 'recv.alone'),
        hash(R.ha, r(R.out)),
        hash(R.hb, r(R.twin)),
        check('replay', [r(R.ha), '=', r(R.hb)], 'the same input returns what the fault-free twin returns', [r(R.form), r(R.out), r(R.twin)]),
        label('recv.alone'),
        when([V.hasMirror, '=', true], 'rule.end'),
        check('replay', [r(R.d1), '=', r(R.d2)], _SAME, [r(R.d1), r(R.d2)]),
        jump('rule.end'),
        label('recv.torn'),
        check('atomic', [r(R.now), '=', r(R.pend)], 'after an input refused by a fault the content is the state before or the state after', [r(R.form), r(R.out, 'error')]),
        label('rule.end'),
]

const _LANDING: Item[] = [
        when([m(V.node, '.flying'), '=', true], 'rule.end'),
        check('available', [r(R.out, 'error'), '!=', PENDING], 'a save resolves', r(R.out)),
        check('robust', [r(R.bad), '=', false], 'no internal exception reaches the caller', r(R.out, 'error')),
        check('count', [r(R.io, 'repeat'), '=', 0], 'a save does not read the same range twice', r(R.io)),
        when([V.saveMax, '>=', 0], 'land.free'),
        check('count', [r(R.io, 'put'), '<=', V.saveMax], 'one save stays within the declared limit of PUT', r(R.io)),
        label('land.free'),
        when([V.isVolatile, '=', false], 'land.busy'),
        when([m(V.owner, '.wrote'), '=', 0], 'land.busy'),
        when(ok(R.out), 'land.busy'),
        check('count', [r(R.io, 'put'), '=', 0], 'a save without a change does not PUT', r(R.io)),
        label('land.busy'),
        when([m(V.node, '.same'), '=', true], 'land.moved'),
        when([m(V.owner, '.sync'), '=', true], 'land.moved'),
        when(ok(R.out), 'land.moved'),
        check('count', [r(R.io, 'put'), '=', 0], 'a save whose content equals the last save does not PUT', r(R.io)),
        label('land.moved'),
        when([r(R.io, 'fail'), '=', 0], 'land.hurt'),
        when(_FRESH, 'land.hurt'),
        check('available', ok(R.out), 'a save resolves when no fault was injected and the node has read the latest', r(R.out, 'error')),
        label('land.hurt'),
        when([r(R.io, 'wrote'), '>', 0], 'rule.end'),
        check('writer', _FRESH, 'a PUT by a node that has not read the write of another node does not enter the store', [m(V.node, '.seen'), r(R.ver)]),
        check('intact', ok(R.probe), 'a copy of the store boots', r(R.probe, 'error')),
        check('intact', ok(R.fit), 'a copy of the store passes its own check', r(R.fit)),
        when([m(V.owner, '.sync'), '=', true], 'rule.end'),
        check('durable', [r(R.sum), '=', m(V.node, '.pend')], 'what boots from a copy of the store after a save equals the content at that save', r(R.diff)),
        label('rule.end'),
]

const _AUDIT: Item[] = [
        ...open('rule.end'),
        check('intact', ok(R.fit), 'the node passes its own check', r(R.fit)),
        when([m(V.owner, '.sync'), '=', true], 'rule.end'),
        when([V.ref, '!=', ''], 'audit.alone'),
        check('replay', [r(R.sum), '=', r(R.pend)], 'the content equals an instance that was given the same inputs without faults', r(R.diff)),
        label('audit.alone'),
        when([V.hasMirror, '=', true], 'rule.end'),
        check('replay', [r(R.d1), '=', r(R.d2)], _SAME, [r(R.d1), r(R.d2)]),
        label('rule.end'),
]

export const rule: Record<string, Item[]> = {
        boot: _BOOT,
        send: [...open('rule.end'), check('compile', [r(R.ha), '=', r(R.hb)], 'the same input compiles to the same bytes', [r(R.a), r(R.b)]), label('rule.end')],
        recv: _RECV,
        landing: _LANDING,
        audit: _AUDIT,
        check: [op('check', V.axis, V.cond, V.note, '', V.seen)],
}
