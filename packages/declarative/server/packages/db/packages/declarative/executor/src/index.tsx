import core from '#server-db'
import { createEngine, createPump, settled } from '@ai-ax/share'
import { createSqlite } from '@ai-ax/server-db-executor-sqlite'
import { createTree } from '@ai-ax/server-db-executor-tree'
import type { Input } from '@ai-ax/server-db-share'

const _KIND = { run: 1, start: 2, answer: 3, reject: 4, changes: 5, listing: 6, stat: 7, explain: 8, ops: 9 }

export const createExecutor = ({ wasm, store, doc, mirror }: Input) => {
        const _engine = createEngine(core)
        const _sqlite = createSqlite(wasm, _engine)
        const _tree = createTree(doc)
        const _storeOf = (at: number) => [store, mirror][at] ?? Promise.reject(new Error('no mirror'))
        const _pump = createPump()
        const _DEVICES = {
                sql: _sqlite.sql,
                read: _sqlite.read,
                open: () => _sqlite.open().then(({ error, value }) => (error === undefined ? value : Promise.reject(new Error(error)))),
                async get([at, slot, from, size]: any[]) {
                        const found = await (await _storeOf(at)).get(slot, from, size ?? undefined)
                        return found ? [found.tag, found.bytes] : null
                },
                put: async ([at, slot, tag, bytes]: any[]) => (await _storeOf(at)).put(slot, bytes, tag ?? ''),
        }
        const _told = ({ error, value }: any) => (error === undefined ? _engine.ask(_KIND.answer, value) : _engine.ask(_KIND.reject, error))
        const _until = async (first: any[]) => {
                const ask = await _pump.until(_DEVICES, first, _told)
                _tree.write(_engine.ask(_KIND.changes, null))
                return settled(ask)
        }
        return {
                compile: (op: object) => _engine.compile([op]),
                run: (bytes: Uint8Array) => _until(_engine.turn(_KIND.run, bytes)),
                start: (op: object) => _until(_engine.ask(_KIND.start, [op])),
                stat: () => _engine.ask(_KIND.stat, null),
                explain: (bytes: Uint8Array): any[][] => _engine.ask(_KIND.explain, bytes),
                debug: _pump.debug,
                trace: _pump.trace,
        }
}

const _facts = createEngine(core)

export const OPS: string[] = _facts.ask(_KIND.ops, null)

export const listing = (): Record<string, any[][]> => _facts.ask(_KIND.listing, null)
