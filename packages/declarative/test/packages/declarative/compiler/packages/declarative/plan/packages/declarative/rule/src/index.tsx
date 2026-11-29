import { PENDING } from '@ai-ax/test-share'
import { R, V, check, hash, jump, label, m, ok, op, open, put, r, when } from '@ai-ax/test-compiler-plan-share'
import type { Item } from '@ai-ax/test-compiler-plan-share'

const _FRESH = [m(V.node, '.seen'), '=', r(R.ver)]

const _SAME = 'store の内容は、twin の store と byte 単位で一致する'

const _BARE = 'TypeError などの内部の例外が、呼び出し側にそのまま出ない'

const _BOOT: Item[] = [
        when([r(R.io, 'fail'), '=', 0], 'boot.hurt'),
        check('available', ok(R.out), '障害を入れていなければ、起動は成功する', r(R.out, 'error')),
        label('boot.hurt'),
        when(ok(R.out), 'rule.end'),
        check('count', [r(R.io, 'wrote'), '=', 0], '起動は store に何も書かない', r(R.io)),
        check('count', [r(R.io, 'repeat'), '=', 0], '起動は store の同じ範囲を 2 回読まない', r(R.io)),
        when([V.bootMax, '>=', 0], 'boot.free'),
        check('count', [r(R.io, 'get'), '<=', V.bootMax], '起動の GET の回数は、宣言した上限を超えない', r(R.io)),
        label('boot.free'),
        when([V.hasHome, '=', true], 'boot.first'),
        when([m(V.home, '.saved'), '!=', null], 'boot.first'),
        when([V.isVolatile, '=', true], 'boot.plain'),
        when([m(V.node, '.sync'), '!=', false], 'boot.first'),
        put(R.tmp, op('has', m(V.home, '.saved'), r(R.firm))),
        when([r(R.firm), '=', r(R.mate)], 'boot.judge'),
        put(R.tmp, op('say', true)),
        label('boot.judge'),
        check('atomic', [r(R.tmp), '=', true], 'store だけから起動した内容は、障害の無い世界の store か、進行中の保存のどちらかと一致する', [r(R.firm), r(R.mate), m(V.home, '.saved')]),
        jump('boot.first'),
        label('boot.plain'),
        put(R.tmp, op('has', m(V.home, '.saved'), r(R.sum))),
        check('atomic', [r(R.tmp), '=', true], '起動した内容は、確定済みの保存か、進行中の保存のどちらかと一致する', [r(R.sum), m(V.home, '.saved')]),
        label('boot.first'),
        when([V.hasPure, '=', true], 'rule.end'),
        check('replay', [r(R.sum), '=', r(R.pure)], '起動した内容は、store を使わずに同じ入力を与えた instance の内容と一致する', r(R.diff)),
        label('rule.end'),
]

const _RECV: Item[] = [
        ...open('rule.end'),
        when([r(R.form), '!=', ''], 'rule.end'),
        check('available', [r(R.out, 'error'), '!=', PENDING], '送った入力は、制限時間内に成功か失敗のどちらかで返る', r(R.form)),
        check('robust', [r(R.bad), '=', false], _BARE, r(R.out, 'error')),
        when([V.feedMax, '>=', 0], 'recv.loose'),
        check('count', [r(R.io, 'wrote'), '<=', V.feedMax], '保存以外の入力による PUT の回数は、宣言した上限を超えない', r(R.io)),
        label('recv.loose'),
        when([m(V.owner, '.sync'), '=', true], 'rule.end'),
        when([r(R.out, 'error'), '!=', PENDING], 'rule.end'),
        when([r(R.io, 'fail'), '=', 0], 'recv.torn'),
        when([V.hasTwin, '=', true], 'recv.alone'),
        when([m(V.node, '.loose'), '=', ''], 'recv.alone'),
        hash(R.ha, r(R.out)),
        hash(R.hb, r(R.twin)),
        check('replay', [r(R.ha), '=', r(R.hb)], '同じ入力は、障害の無い twin と同じ結果を返す', [r(R.form), r(R.out), r(R.twin)]),
        label('recv.alone'),
        when([V.hasMirror, '=', true], 'rule.end'),
        check('replay', [r(R.d1), '=', r(R.d2)], _SAME, [r(R.d1), r(R.d2)]),
        jump('rule.end'),
        label('recv.torn'),
        check('atomic', [r(R.now), '=', r(R.pend)], '障害で失敗した入力の後の内容は、適用前か適用後のどちらかと一致する', [r(R.form), r(R.out, 'error')]),
        label('rule.end'),
]

const _LANDING: Item[] = [
        when([m(V.node, '.flying'), '=', true], 'rule.end'),
        check('available', [r(R.out, 'error'), '!=', PENDING], '保存は、制限時間内に成功か失敗のどちらかで返る', r(R.out)),
        check('robust', [r(R.bad), '=', false], _BARE, r(R.out, 'error')),
        check('count', [r(R.io, 'repeat'), '=', 0], '保存は store の同じ範囲を 2 回読まない', r(R.io)),
        when([V.saveMax, '>=', 0], 'land.free'),
        check('count', [r(R.io, 'put'), '<=', V.saveMax], '保存 1 回の PUT の回数は、宣言した上限を超えない', r(R.io)),
        label('land.free'),
        when([V.isVolatile, '=', false], 'land.busy'),
        when([m(V.owner, '.wrote'), '=', 0], 'land.busy'),
        when(ok(R.out), 'land.busy'),
        check('count', [r(R.io, 'put'), '=', 0], '前の保存から成功した入力が無い時、保存は PUT しない', r(R.io)),
        label('land.busy'),
        when([m(V.node, '.same'), '=', true], 'land.moved'),
        when([m(V.owner, '.sync'), '=', true], 'land.moved'),
        when(ok(R.out), 'land.moved'),
        check('count', [r(R.io, 'put'), '=', 0], '内容が直前の保存と同じ時、保存は PUT しない', r(R.io)),
        label('land.moved'),
        when([r(R.io, 'fail'), '=', 0], 'land.hurt'),
        when(_FRESH, 'land.hurt'),
        check('available', ok(R.out), '障害を入れておらず、node が最新の store を読んでいる時、保存は成功する', r(R.out, 'error')),
        label('land.hurt'),
        when([r(R.io, 'wrote'), '>', 0], 'rule.end'),
        check('writer', _FRESH, '他の node の書き込みをまだ読んでいない node の PUT は、store に入らない', [m(V.node, '.seen'), r(R.ver)]),
        check('intact', ok(R.probe), '保存後の store の copy から起動できる', r(R.probe, 'error')),
        check('intact', ok(R.fit), '保存後の store の copy から起動した node は、verify を通る', r(R.fit)),
        when([m(V.owner, '.sync'), '=', true], 'rule.end'),
        check('durable', [r(R.sum), '=', m(V.node, '.pend')], '保存後に store の copy から起動した内容は、保存した時点の内容と一致する', r(R.diff)),
        label('rule.end'),
]

const _AUDIT: Item[] = [
        ...open('rule.end'),
        check('intact', ok(R.fit), '動いている node は、verify を通る', r(R.fit)),
        when([m(V.owner, '.sync'), '=', true], 'rule.end'),
        when([V.ref, '!=', ''], 'audit.alone'),
        check('replay', [r(R.sum), '=', r(R.pend)], '内容は、障害無しで同じ入力を与えた instance の内容と一致する', r(R.diff)),
        label('audit.alone'),
        when([V.hasMirror, '=', true], 'rule.end'),
        check('replay', [r(R.d1), '=', r(R.d2)], _SAME, [r(R.d1), r(R.d2)]),
        label('rule.end'),
]

export const rule: Record<string, Item[]> = {
        boot: _BOOT,
        send: [...open('rule.end'), check('compile', [r(R.ha), '=', r(R.hb)], '同じ入力は、2 回 compile しても同じ binary になる', [r(R.a), r(R.b)]), label('rule.end')],
        recv: _RECV,
        landing: _LANDING,
        audit: _AUDIT,
        check: [op('check', V.axis, V.cond, V.note, '', V.seen)],
}
