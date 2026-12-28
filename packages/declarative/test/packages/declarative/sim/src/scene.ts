import { coreOf, followed, plain, seated, settled, stocked } from '@ai-ax/test-sim-play'
import type { Facts, Heirs, Verdict } from '@ai-ax/test-sim-play'
import type { Sim } from './start.ts'

const _REST = 70

const _IDLE = 10

const _WAKES = 5

// @NOTE 公開側に置いた物の全ての中身から page の名前を拾う。閉じた page の中身が残っていても見つかる
const _PAGE = /"pages\/((?:[^"\\/]|\\.)*)":/g

interface Known {
        isListed: boolean
        isShelf: boolean
}

export const createScene = (t: Sim, nodes: ReturnType<Sim['node']>[], { isListed, isShelf }: Known) => {
        const _last = nodes.at(-1)!
        let [_marks, _facts, _isAway, _isTorn, _isLate] = [[] as string[], {} as Facts, false, false, false]
        const _known = new Map<string, Heirs>()
        let _heirs: Heirs | null = null
        const _sync = async () => (isShelf ? nodes[1].feed({ form: 'sync_files', input: {} }) : null)
        const told = (found: Verdict[]) => found.every(([axis, isKept, seen]) => t.check(axis, isKept, undefined, seen))
        const look = async () => {
                const _dumped = () => Promise.all(nodes.filter((node) => !_isAway || node !== _last).map((node) => node.dump()))
                if (_isLate) await _dumped()
                _isLate = false
                const [_server, ..._near] = await _dumped()
                _facts = { ..._server, near: _near.map((it) => it.tree), texts: t.store('r2').texts(_server.files), open: t.store('r2').peek(_server.posted).flatMap((text) => [...text.matchAll(_PAGE)].map(([, name]) => JSON.parse(`"${name}"`))) }
                told([...settled(_facts).filter(([axis]) => axis !== 'link' || !_isTorn), ...(isShelf ? [stocked(_facts)] : [])])
                _marks.push(plain(coreOf(_facts)))
                return coreOf(_facts)
        }
        // @NOTE 公開した列が今どの名前かを、table の列の並びだけから追う。取り消しとやり直しは、同じ並びだった時の答えに戻す
        const _traced = (form: string, input: any, from: Facts['tables']) => {
                const _shape = plain(Object.entries(_facts.tables).map(([page, { cols }]) => [page, cols]))
                const _isBack = /^(undo|redo)/.test(form) && _known.has(_shape)
                if (form === 'publish') _known.clear()
                if (form === 'publish') _heirs = input.page ? { page: input.page, cols: Object.fromEntries(_facts.tables[input.page].cols.map((col) => [col, col])) } : null
                if (_heirs) _heirs = _isBack ? _known.get(_shape)! : followed(_heirs, from, _facts.tables)
                if (_heirs) _known.set(_shape, _heirs)
        }
        return {
                facts: () => _facts,
                heirs: () => _heirs,
                people: () => nodes.length - (_isAway ? 2 : 1),
                look,
                told,
                marks(from?: string[]) {
                        if (from) _marks = from
                        return _marks
                },
                async flush() {
                        const _out = await nodes[0].flush()
                        if (!_out.error) _marks = [plain(await look())]
                        return _out
                },
                // @NOTE 眠った server は、R2 が続けて失敗して何度か起きられないことがある
                async nap(at: number) {
                        await nodes[0].flush()
                        await t.tick(_IDLE)
                        await nodes[0].nap(at % _WAKES)
                        _isLate = true
                },
                async rest() {
                        await t.tick(_REST)
                        await look()
                        const { busy: _busy } = _facts
                        await t.tick(_REST)
                        await look()
                        const _spent = [_facts.busy - _busy, t.waits(nodes[0].name)]
                        told([['still', _spent.every((it) => it === 0), _spent]])
                },
                async turn() {
                        if (nodes.length < 3) return false
                        _isAway = !_isAway
                        await (_isAway ? _last.part() : _last.join())
                        return !_isAway
                },
                async boot() {
                        [_isAway, _isTorn, _heirs] = [false, false, null]
                        for (const node of nodes) await node.boot()
                        await _sync()
                },
                async list() {
                        const _pages = isListed ? Object.keys(_facts.tables) : []
                        for (const page of _pages) await nodes[1].feed({ form: 'list_rows', input: { page } })
                        await look()
                },
                async step(at: number, form: string, input: any = {}) {
                        const [_was, _out] = [_facts, await nodes[at + 1].feed({ form, input })]
                        _isTorn ||= /^store is down/.test(_out.error)
                        const _core = await look()
                        if (!_out.error) _traced(form, input, _was.tables)
                        if (!_out.error && !/^(undo|redo)/.test(form)) told([seated(_facts, _was)])
                        if (_was.own && _facts.own === '') _heirs = null
                        return { out: _out, core: _core }
                },
        }
}
