import { answered, arrived, coreOf, createRand, drawn, isWithin, plain, same, textAt, written } from '@ai-ax/test-sim-play'
import type { createScene } from './scene.ts'
import type { Form, Move, Write } from '@ai-ax/test-sim-play'
import type { Sim } from './start.ts'

const _ROW = /^(.*)\/\d+$/

const _pagesOf = (keys: string[]) => keys.flatMap((key) => _ROW.exec(key)?.[1] ?? [])

const _placesOf = (core: Record<string, any>) => Object.keys(core).filter((key) => key.includes('/sections/') && core[key]).map((key): [key: string, over: string, pos: number] => [key, key.slice(0, key.lastIndexOf('/')), core[key].pos])

const _isTied = (core: Record<string, any>) => _placesOf(core).some(([key, over, pos], _, all) => all.some((it) => it[0] !== key && it[1] === over && it[2] === pos))

// @NOTE 取り消しは残った section と項目の番号を詰め直すので、番号ではなく並ぶ順で比べる
const _ranked = (core: Record<string, any>) => ({ ...core, ...Object.fromEntries(_placesOf(core).map(([key, over, pos], _, all) => [key, { ...core[key], pos: all.filter((it) => it[1] === over && it[2] < pos).length }])) })

export const createBoth = (t: Sim, { facts: _now, flush: _flush, heirs: _heirs, step: _step, told: _told }: ReturnType<typeof createScene>, forms: Form[], seed: number): Record<string, (moves: Move[], at: number) => Promise<any>> => {
        const _isBack = forms.some(({ name }) => name === 'undo_edit')
        const _kinds = (core: Record<string, any>, key: string) => plain((core[key] ?? []).filter(([, , name]: any[]) => name === 'kind'))
        return {
                async pair([mine, other], at) {
                        const [_before, _isLate] = [coreOf(_now()), at % 2 > 0]
                        if (!_isBack) return
                        const _first = (await _step(mine.node, mine.form, mine.input)).core
                        const _held = _isLate ? (await _step(mine.node, 'undo_edit')).core : _first
                        const _second = (await _step(other.node, other.form, other.input)).core
                        const _sides = [[_before, _first], [_held, _second]]
                        const _touched = _sides.map(([from, to]) => Object.keys({ ...from, ...to }).filter((key) => plain(from[key]) !== plain(to[key])))
                        if (_touched.some((keys) => keys.length === 0) || _touched[0].some((key) => _touched[1].includes(key))) return
                        // @NOTE 片方が列の並びか列の種類を変えた page は、相手の行と layout の見え方も一緒に変わるので、key ごとの足し合わせでは比べない (cross と ai-ax 自身の世界で確かめる)
                        if ([0, 1].some((at) => _touched[at].some((key) => (key.endsWith('/looks') ? _kinds(_sides[at][0], key) !== _kinds(_sides[at][1], key) : Array.isArray(_sides[at][1][key] ?? _sides[at][0][key])) && _touched[1 - at].some((own) => own.startsWith(`${key.replace(/\/looks$/, '')}/`) || own.startsWith(`pages/${key.replace(/\/looks$/, '')}/`))))) return
                        // @NOTE 片方が行を途中に入れるか途中から消した page は、後ろの行の番号がずれるので、相手がその page の行を触っていたら比べない
                        if ([0, 1].some((at) => _pagesOf(_touched[at]).some((page, nth, all) => all.indexOf(page) < nth && _pagesOf(Object.keys(_sides[at][0])).filter((it) => it === page).length !== _pagesOf(Object.keys(_sides[at][1])).filter((it) => it === page).length && _pagesOf(_touched[1 - at]).includes(page)))) return
                        const [_base, _more, _keys] = _isLate ? [_second, _first, _touched[0]] : [_before, _second, _touched[1]]
                        const _want = { ..._base, ...Object.fromEntries(_keys.map((key) => [key, _more[key]])) }
                        const _found = (await _step(mine.node, _isLate ? 'redo_edit' : 'undo_edit')).core
                        // @NOTE 2 人が同じ位置に section か項目を足した時は、足し合わせると並ぶ順が決まらないので比べない (ui/pair で確かめる)
                        if (_isTied(_want)) return
                        _told([same('two', _ranked(_want), _ranked(_found))])
                },
                // @NOTE 相手の改名は、自分の編集の後の table と layout から作り直す (足したばかりの列や page を改名できるようにする)
                async cross([mine, other], at) {
                        const _before = coreOf(_now())
                        const _first = await _step(mine.node, mine.form, mine.input)
                        // @NOTE 改名の入力は 8 通り引き、自分がいま作った page か列を指すものを先に選ぶ (作ったばかりのものへの改名が、取り消しの控えを一番揺らす)
                        const _fresh = Object.keys(_first.core).filter((key) => Array.isArray(_first.core[key]) && !key.endsWith('/looks')).flatMap((page) => [...(_before[page] ? [] : [page]), ..._first.core[page].filter((col: string) => !_before[page]?.includes(col))])
                        const _drawn = Array.from({ length: 8 }, (_, nth) => drawn(forms.find(({ name }) => name === other.form)!, _now(), createRand(seed * 211 + at + nth * 977)))
                        const _second = await _step(other.node, other.form, _drawn.find((it) => it && _fresh.some((name) => Object.values(it).includes(name))) ?? _drawn[0] ?? other.input)
                        if (!_isBack || new Set([_before, _first.core, _second.core].map(plain)).size < 3 || _first.out.error || _second.out.error) return
                        const _mine = await _step(mine.node, 'undo_edit')
                        if (_mine.out.error || !_told([same('two', _before, (await _step(other.node, 'undo_edit')).core)])) return
                        if (!_told([same('two', _mine.core, (await _step(other.node, 'redo_edit')).core)])) return
                        _told([same('redo', _second.core, (await _step(mine.node, 'redo_edit')).core)])
                },
                async write(moves, at) {
                        const _rounds = 1 + (at % 3)
                        let [_mine, _other] = moves as Write[]
                        for (let nth = 0; nth < _rounds; nth++) {
                                if (nth) [_mine, _other] = written(_now(), forms, createRand(seed * 101 + at + nth), [_mine.node, _other.node], _mine)
                                const _lost = (await _step(_mine.node, _mine.form, _mine.input)).out.error || (await _step(_other.node, _other.form, _other.input)).out.error
                                const _isIn = (it: Write) => isWithin(textAt(_now(), it), it.word)
                                if (_lost || !_told([same('both', [true, true], [_mine.isWhole || _isIn(_mine), _isIn(_other)])])) return
                        }
                        const _core = coreOf(_now())
                        for (let nth = 0; nth < _rounds && _isBack; nth++) await _step(_mine.node, 'undo_edit')
                        if (_isBack && _rounds === 1 && !_told([same('two', [_other.alone], [textAt(_now(), _other)])])) return
                        for (let nth = 0; nth < _rounds && _isBack; nth++) await _step(_mine.node, 'redo_edit')
                        _told([same('redo', _core, coreOf(_now()))])
                },
                async guest([{ node, form, input }], at) {
                        const _sheet = await t.guest()
                        const _said = _sheet && answered(_sheet, at)
                        if (!_said) return
                        const _heard = [await t.guest(_said), await t.guest({ ..._said, names: [..._said.names, '_id'], rows: [[..._said.rows[0], '1']] })]
                        if (!_told([same('guest', [true, false], _heard)])) return
                        const _held = _heirs()
                        await _step(node, form, input)
                        const _own = /publish$/.test(form) ? _held : _heirs()
                        if (/publish$/.test(form)) await _flush()
                        for (let nth = 0; nth < 2; nth++) if ((await _step(0, 'merge_inbox')).out.error || !_told([arrived(_now(), _own, _said)])) return
                },
        }
}
