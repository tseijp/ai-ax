import { PICKS, coreOf, createRand, denied, done, keptOf, next, openOf, plain, regionOf, same, seenOf, shelfOf, stamped, strayed } from '@ai-ax/test-sim-play'
import { createBoth } from './both.ts'
import { createScene } from './scene.ts'
import type { Facts, Form, Move } from '@ai-ax/test-sim-play'
import type { Sim, World } from './start.ts'

const _FAULTS = ['before', 'after', 'read']

const _LIFE = ['open', 'keep', 'save', 'seed', 'undo_edit', 'redo_edit', 'undo', 'redo']

const _BACK = 3

const _MOVES = ['create_file', 'move_file', 'remove_file', 'restore_file', 'rename_file', 'toggle_pin', 'write_file', 'edit_file']

const _wholeOf = (facts: Facts) => plain([coreOf(facts), facts.tables, facts.texts, facts.files])

// @NOTE 公開の印は、開く時に store の公開物へ合わせるので、保存した内容とは比べない (link が見る)
const _unmarked = (core: string) => plain(Object.fromEntries(Object.entries<any>(JSON.parse(core)).map(([key, item]) => [key, key.startsWith('pages/') ? { ...item, form: undefined } : item])))

export const explore = async (t: Sim, { skip }: World, forms: Form[], { seed, turns = 40 }: { seed: number; turns?: number }) => {
        const region = regionOf(seed, turns)
        const nodes = [t.node('server1', 'server'), ...Array.from({ length: region.use === 'crowd' ? 2 : 1 }, (_, at) => t.node(`client${at + 1}`, 'client'))]
        const live = forms.filter(({ name }) => !_LIFE.includes(name) && !skip.includes(name))
        const [isShelf, isBack, isListed, isFresh] = ['sync_files', 'undo_edit', 'list_rows', 'seed'].map((form) => forms.some(({ name }) => name === form))
        const _isOwn = (form: string) => forms.some(({ name, isBare }) => name === form && !isBare)
        const scene = createScene(t, nodes, { isListed, isShelf })
        const { boot: _boot, facts: _now, list: _list, look: _look, marks: _marks, people: _people, step: _step, told: _told, turn: _turn } = scene
        const _moved = async (node: number, form: string, input: any, before: Facts) => {
                const isPurge = form === 'remove_file' && [input.id].flat().some((id: string) => id.startsWith('.trash'))
                const [had, has] = [before, _now()].map(({ files }) => files.length)
                const isWhole = form !== 'create_file' && !isPurge && had === has
                const [from, to] = [before, _now()].map((it) => shelfOf(it, isWhole))
                if (plain(from) === plain(to)) return
                await _step(node, 'undo')
                if (_told([same('undo', from, shelfOf(_now(), isWhole))])) await _step(node, 'redo').then(() => _told([same('redo', to, shelfOf(_now(), isWhole))]))
        }
        const _away = async (node: number, form: string, input: any, held: Facts, at: number) => {
                const spot = strayed(form, forms, _now(), createRand(seed * 311 + at))
                return spot && !(await _step(node, 'open_row', spot)).out.error ? keptOf(form, input, _now(), held) : null
        }
        const _vain = async (node: number, form: string, input: any, whole: string) => {
                const { out } = await _step(node, 'undo_edit')
                if (_told([['vain', _wholeOf(_now()) !== whole, [form, input, out]]])) await _step(node, 'redo_edit')
        }
        let _top: number | null = null
        const _RUN: Record<string, (moves: Move[], at: number) => Promise<any>> = {
                async edit([{ node, form, input }], at) {
                        const [before, held] = [coreOf(_now()), _now()]
                        const { out, core } = await _step(node, form, input)
                        const [isTop, isSame, whole] = [_top === node, plain(before) === plain(core), _wholeOf(_now())]
                        if (out.error) return _told([same('half', before, core), denied(input, _now(), out.error)])
                        if (_wholeOf(held) !== whole) _top = null
                        t.paired(form)
                        if (!_told([...done({ name: form } as Form, input, _now(), held, out.ok), stamped(input, _now(), held, t.now())])) return
                        if (isTop && _top === node) return _vain(node, form, input, whole)
                        if (_MOVES.includes(form)) return _moved(node, form, input, held)
                        if (!isBack || at % _BACK > 0 || !_isOwn(form) || isSame) return
                        const kept = await _away(node, form, input, held, at)
                        const undone = await _step(node, 'undo_edit')
                        if (!_told([same('undo', before, undone.core), ...(kept ? [same('open', { kept }, { kept: openOf(_now()) })] : [])])) return
                        if (at % 2) return void (_told([same('redo', core, (await _step(node, 'redo_edit')).core)]) && (_top = node))
                        const again = await _step(node, form, input)
                        if (!again.out.error && plain(again.core) !== plain(before)) _told([same('redo', again.core, (await _step(node, 'redo_edit')).core)])
                },
                async sleep([move], at) {
                        await scene.nap(at)
                        if (!PICKS.test(move.form)) return _RUN.edit([move], at)
                        const { out } = await _step(move.node, move.form, move.input)
                        if (!out.error) t.paired(move.form)
                        const seen = seenOf(_now())
                        if (!out.error && !(await _step(move.node, move.form, move.input)).out.error) _told([same('woken', seenOf(_now()), seen)])
                },
                async away() {
                        const held = _now()
                        const isBack = await _turn()
                        await _look()
                        if (isBack) _told([same('back', { ...coreOf(held), ...shelfOf(held) }, { ...coreOf(_now()), ...shelfOf(_now()) })])
                },
                ...createBoth(t, scene, forms, seed),
                async flush() {
                        if ((await scene.flush()).error) return
                        const puts = t.store('r2').puts()
                        const more = await nodes[0].flush()
                        t.check('once', Boolean(more.error) || t.store('r2').puts() === puts)
                },
                async crash(_, at) {
                        for (const node of at % 2 ? nodes : [...nodes].reverse()) await node.kill()
                        t.store('r2').fail('')
                        await _boot()
                        const [saved, core] = [_marks().map(_unmarked), _unmarked(plain(await _look()))]
                        const want = saved.includes(core) ? core : saved.at(-1)!
                        _told([same('durable', JSON.parse(want), JSON.parse(core))])
                        await nodes[0].audit()
                        await _list()
                        _marks([plain(coreOf(_now()))])
                },
                async ready([{ node, form, input }], at) {
                        await _step(node, form, input)
                        await _went(at, true)
                },
                rest: scene.rest,
                restart: (moves, at) => _RUN.flush(moves, at).then(() => _RUN.crash(moves, at)),
                fault: async (_, at) => t.store('r2').fail(_FAULTS[at % _FAULTS.length]),
        }
        const _went = async (at: number, isReady = false) => {
                const moves = next(region, at, _people(), live, _now(), isReady)
                if (moves[0].kind !== 'edit') _top = null
                await _RUN[moves[0].kind](moves, at)
        }
        await _boot()
        await _look()
        if (isFresh) await _step(0, 'seed')
        await _list()
        for (let at = 0; at < turns && _now().own !== ''; at++) await _went(at)
        t.store('r2').fail('')
        if (_now().own !== '') await scene.rest().then(() => _RUN.restart([], 0))
        for (let nth = 0; nth < 2 && _now().own; nth++) await _RUN.edit([{ kind: 'edit', node: 0, form: 'remove_file', input: { id: _now().own } }], 1)
        const late = forms.find(({ name }) => name === 'publish')
        if (late && _now().own === '') await _step(0, late.name, late.fields.page ? { page: Object.keys(_now().tables)[0] } : {})
        await scene.rest()
        return region
}
