import { PICKS, coreOf, createRand, denied, done, isWithin, keptOf, next, openOf, plain, regionOf, same, seenOf, shelfOf, strayed, textAt, written } from '@ai-ax/test-sim-play'
import { createScene } from './scene.ts'
import type { Facts, Form, Move, Write } from '@ai-ax/test-sim-play'
import type { Sim, World } from './start.ts'

const _FAULTS = ['before', 'after', 'read']

const _LIFE = ['open', 'keep', 'save', 'seed', 'undo_edit', 'redo_edit', 'undo', 'redo']

const _BACK = 3

const _IDLE = 10

const _MOVES = ['create_file', 'move_file', 'remove_file', 'restore_file', 'rename_file', 'toggle_pin', 'write_file', 'edit_file']

export const explore = async (t: Sim, { skip }: World, forms: Form[], { seed, turns = 40 }: { seed: number; turns?: number }) => {
        const region = regionOf(seed, turns)
        const nodes = [t.node('server1', 'server'), ...Array.from({ length: region.use === 'crowd' ? 2 : 1 }, (_, at) => t.node(`client${at + 1}`, 'client'))]
        const live = forms.filter(({ name }) => !_LIFE.includes(name) && !skip.includes(name))
        const [isShelf, isNoted, isBack, isListed, isFresh] = ['sync_files', 'keep', 'undo_edit', 'list_rows', 'seed'].map((form) => forms.some(({ name }) => name === form))
        const _isOwn = (form: string) => forms.some(({ name, isBare }) => name === form && !isBare)
        const { boot: _boot, facts: _now, list: _list, look: _look, marks: _marks, people: _people, step: _step, told: _told, turn: _turn } = createScene(t, nodes, { isListed, isShelf })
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
        const _RUN: Record<string, (moves: Move[], at: number) => Promise<any>> = {
                async edit([{ node, form, input }], at) {
                        const [before, held] = [coreOf(_now()), _now()]
                        const { out, core } = await _step(node, form, input)
                        if (out.error) return _told([same('half', before, core), denied(input, _now(), out.error)])
                        if (!_told(done({ name: form } as Form, input, _now(), held, out.ok))) return
                        if (_MOVES.includes(form)) return _moved(node, form, input, held)
                        if (!isBack || at % _BACK > 0 || !_isOwn(form) || plain(before) === plain(core)) return
                        const kept = await _away(node, form, input, held, at)
                        const undone = await _step(node, 'undo_edit')
                        if (!_told([same('undo', before, undone.core), ...(kept ? [same('open', { kept }, { kept: openOf(_now()) })] : [])])) return
                        if (at % 2) return _told([same('redo', core, (await _step(node, 'redo_edit')).core)])
                        const again = await _step(node, form, input)
                        if (!again.out.error && plain(again.core) !== plain(before)) _told([same('redo', again.core, (await _step(node, 'redo_edit')).core)])
                },
                async sleep([move], at) {
                        await nodes[0].flush()
                        await t.tick(_IDLE)
                        await nodes[0].kill()
                        await nodes[0].boot()
                        if (!PICKS.test(move.form)) return _RUN.edit([move], at)
                        const { out } = await _step(move.node, move.form, move.input)
                        const seen = seenOf(_now())
                        if (!out.error && !(await _step(move.node, move.form, move.input)).out.error) _told([same('woken', seenOf(_now()), seen)])
                },
                async away() {
                        const held = _now()
                        const isBack = await _turn()
                        await _look()
                        if (isBack) _told([same('back', { ...coreOf(held), ...shelfOf(held) }, { ...coreOf(_now()), ...shelfOf(_now()) })])
                },
                async pair([mine, other], at) {
                        const [before, isLate] = [coreOf(_now()), at % 2 > 0]
                        const first = (await _step(mine.node, mine.form, mine.input)).core
                        const held = isLate ? (await _step(mine.node, 'undo_edit')).core : first
                        const second = (await _step(other.node, other.form, other.input)).core
                        const touched = [[before, first], [held, second]].map(([from, to]) => Object.keys(to).filter((key) => plain(from[key]) !== plain(to[key])))
                        if (touched.some((keys) => keys.length === 0) || touched[0].some((key) => touched[1].includes(key))) return
                        const [base, more, keys] = isLate ? [second, first, touched[0]] : [before, second, touched[1]]
                        const want = { ...base, ...Object.fromEntries(keys.map((key) => [key, more[key]])) }
                        _told([same('two', want, (await _step(mine.node, isLate ? 'redo_edit' : 'undo_edit')).core)])
                },
                async write(moves, at) {
                        const rounds = 1 + (at % 3)
                        let [mine, other] = moves as Write[]
                        for (let nth = 0; nth < rounds; nth++) {
                                if (nth) [mine, other] = written(_now(), forms, createRand(seed * 101 + at + nth), [mine.node, other.node], mine)
                                const lost = (await _step(mine.node, mine.form, mine.input)).out.error || (await _step(other.node, other.form, other.input)).out.error
                                const isIn = (it: Write) => isWithin(textAt(_now(), it), it.word)
                                if (lost || !_told([same('both', [true, true], [mine.isWhole || isIn(mine), isIn(other)])])) return
                        }
                        const core = coreOf(_now())
                        for (let nth = 0; nth < rounds && isBack; nth++) await _step(mine.node, 'undo_edit')
                        if (isBack && rounds === 1 && !_told([same('two', [other.alone], [textAt(_now(), other)])])) return
                        for (let nth = 0; nth < rounds && isBack; nth++) await _step(mine.node, 'redo_edit')
                        _told([same('redo', core, coreOf(_now()))])
                },
                async flush() {
                        const out = await nodes[0].flush()
                        if (out.error) return
                        _marks([plain(await _look())])
                        const puts = t.store('r2').puts()
                        const more = await nodes[0].flush()
                        t.check('once', Boolean(more.error) || t.store('r2').puts() === puts)
                },
                async crash(_, at) {
                        for (const node of at % 2 ? nodes : [...nodes].reverse()) await node.kill()
                        t.store('r2').fail('')
                        await _boot()
                        const [saved, core] = [[..._marks()], plain(await _look())]
                        const want = isNoted || !saved.includes(core) ? saved.at(-1)! : core
                        _told([same('durable', JSON.parse(want), JSON.parse(core))])
                        await nodes[0].audit()
                        await _list()
                        _marks([core])
                },
                restart: (moves, at) => _RUN.flush(moves, at).then(() => _RUN.crash(moves, at)),
                fault: async (_, at) => t.store('r2').fail(_FAULTS[at % _FAULTS.length]),
        }
        await _boot()
        if (isFresh) await nodes[1].feed({ form: 'seed', input: {} })
        await _look()
        await _list()
        for (let at = 0; at < turns; at++) {
                const moves = next(region, at, _people(), live, _now())
                await _RUN[moves[0].kind](moves, at)
        }
        t.store('r2').fail('')
        await _RUN.restart([], 0)
        return region
}
