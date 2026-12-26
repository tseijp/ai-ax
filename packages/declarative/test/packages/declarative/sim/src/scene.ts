import { coreOf, plain, settled, stocked } from '@ai-ax/test-sim-play'
import type { Facts, Verdict } from '@ai-ax/test-sim-play'
import type { Sim } from './start.ts'

interface Known {
        isListed: boolean
        isShelf: boolean
}

export const createScene = (t: Sim, nodes: ReturnType<Sim['node']>[], { isListed, isShelf }: Known) => {
        const _last = nodes.at(-1)!
        let [_marks, _facts, _isAway] = [[] as string[], {} as Facts, false]
        const _sync = async () => (isShelf ? nodes[1].feed({ form: 'sync_files', input: {} }) : null)
        const told = (found: Verdict[]) => found.every(([axis, isKept, seen]) => t.check(axis, isKept, undefined, seen))
        const look = async () => {
                const [_server, ..._near] = await Promise.all(nodes.filter((node) => !_isAway || node !== _last).map((node) => node.dump()))
                _facts = { ..._server, near: _near.map((it) => it.tree), texts: t.store('r2').texts(_server.files) }
                told([...settled(_facts), ...(isShelf ? [stocked(_facts)] : [])])
                _marks.push(plain(coreOf(_facts)))
                return coreOf(_facts)
        }
        return {
                facts: () => _facts,
                people: () => nodes.length - (_isAway ? 2 : 1),
                look,
                told,
                marks(from?: string[]) {
                        if (from) _marks = from
                        return _marks
                },
                async turn() {
                        if (nodes.length < 3) return false
                        _isAway = !_isAway
                        await (_isAway ? _last.part() : _last.join())
                        return !_isAway
                },
                async boot() {
                        _isAway = false
                        for (const node of nodes) await node.boot()
                        await _sync()
                },
                async list() {
                        const _pages = isListed ? Object.keys(_facts.tables) : []
                        for (const page of _pages) await nodes[1].feed({ form: 'list_rows', input: { page } })
                        await look()
                },
                async step(at: number, form: string, input: any = {}) {
                        const _out = await nodes[at + 1].feed({ form, input })
                        if (_out.error) await _sync()
                        return { out: _out, core: await look() }
                },
        }
}
