import core from '#server-db-executor.wasm'
import { createEngine, createPump, settled } from '@ai-ax/share'
import { createSqlite } from '@ai-ax/server-db-executor-sqlite'
import { createTree } from '@ai-ax/server-db-executor-tree'
import type { Input } from './types.ts'

const _KIND = { run: 0, load: 1, start: 2, answer: 3, reject: 4, changes: 5, stat: 6, moves: 7, request: 8 }

const _LINKS = ['compile', 'link']

interface Ran {
        kind?: 'compile' | 'link'
        request?: Uint8Array
        value?: any
}

export const createExecutor = ({ wasm, store, doc, mirror }: Input) => {
        const _engine = createEngine(core)
        const _sqlite = createSqlite(wasm, _engine)
        const _tree = createTree(doc)
        const _storeOf = (at: number) => [store, mirror][at] ?? Promise.reject(new Error('no mirror'))
        const _pump = createPump()
        let _kept: any
        const _DEVICES = {
                sql(args: any[]) {
                        const _found = _sqlite.sql(args)
                        if (!args[2] || _found.error !== undefined) return _found
                        _kept = _found.value
                        return { value: null }
                },
                read: _sqlite.read,
                open: () => _sqlite.open().then(({ error, value }) => (error === undefined ? value : Promise.reject(new Error(error)))),
                async get([at, slot, from, size]: any[]) {
                        const _found = await (await _storeOf(at)).get(slot, from, size ?? undefined)
                        return _found ? [_found.tag, _found.bytes] : null
                },
                async put([at, slot, tag, sizes]: any[]) {
                        const _bytes = new Uint8Array(sizes.reduce((sum: number, size: number) => sum + size, 0))
                        sizes.reduce((from: number, size: number, index: number) => (_bytes.set(_engine.told(_engine.call('page_piece', index)), from), from + size), 0)
                        return (await _storeOf(at)).put(slot, _bytes, tag ?? '')
                },
        }
        const _told = ({ error, value }: any) => (error === undefined ? _engine.ask(_KIND.answer, value) : _engine.ask(_KIND.reject, error))
        const _until = async (first: any[]): Promise<Ran> => {
                _kept = undefined
                const _ask = await _pump.until(_DEVICES, first, _told)
                if (_LINKS.includes(_ask[0])) return { kind: _ask[0], request: _ask[1] }
                _tree.write(_engine.ask(_KIND.changes, null))
                const _made = await settled(_ask)
                return { value: _kept ?? _made }
        }
        return {
                request: (op: object): Uint8Array => _engine.ask(_KIND.request, [op]),
                run: (bytes: Uint8Array) => _until(_engine.turn(_KIND.run, bytes)),
                load: (bytes: Uint8Array) => _until(_engine.turn(_KIND.load, bytes)),
                start: (op: object) => _until(_engine.ask(_KIND.start, [op])),
                stat: () => _engine.ask(_KIND.stat, null),
                moves: (): { moves: any[]; schema: any[] } => _engine.ask(_KIND.moves, null),
                debug: _pump.debug,
                trace: _pump.trace,
        }
}

export type * from './types.ts'
