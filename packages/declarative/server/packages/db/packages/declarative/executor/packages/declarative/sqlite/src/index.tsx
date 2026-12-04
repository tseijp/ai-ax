import SQLiteESMFactory from 'wa-sqlite/dist/wa-sqlite-async.mjs'
import * as SQLite from 'wa-sqlite'
import { createPager } from '@ai-ax/server-db-executor-sqlite-page'
import { guardOf } from '@ai-ax/server-db-executor-sqlite-guard'
import type { Store } from '@ai-ax/server-db-share'

export const createSqlite = (wasm: WebAssembly.Module, store: Store, mirror?: Store) => {
        const { vfs, ...pager } = createPager(store, mirror)
        let _api: any = null
        let _db = 0
        const _boot = async () => {
                const instantiateWasm = (imports: WebAssembly.Imports, done: (instance: WebAssembly.Instance) => WebAssembly.Exports) => done(new WebAssembly.Instance(wasm, imports))
                // @MEMO locateFile を消さないこと。無いと emscripten が new URL(..., import.meta.url) を実行し、import.meta.url が undefined になる bundle 済みの workerd (deploy 環境) で TypeError になる (#53)
                _api = SQLite.Factory(await SQLiteESMFactory({ instantiateWasm, locateFile: (file: string) => file }))
                _api.vfs_register(vfs, true)
        }
        const _query = async (text: string, params: any[], limit: number) => {
                const found = { names: [] as string[], rows: [] as any[][] }
                for await (const stmt of _api.statements(_db, text)) {
                        _api.bind_collection(stmt, params)
                        found.names = _api.column_names(stmt)
                        found.rows = []
                        while (found.rows.length < limit && (await _api.step(stmt)) === SQLite.SQLITE_ROW) found.rows.push(_api.row(stmt))
                }
                return found
        }
        const _free = () => {
                _api.set_authorizer(_db, null, null)
                _api.progress_handler(_db, 0, null, null)
        }
        const all = async (text: string, params: any[] = []) => (await _query(text, params, Infinity)).rows
        return {
                ...pager,
                all,
                async open() {
                        if (!_api) await _boot()
                        if (_db) await _api.close(_db)
                        _db = await _api.open_v2('db')
                },
                read(text: string, limit: number, budget: number, mode: number) {
                        let ticks = 0
                        _api.set_authorizer(_db, guardOf(mode), null)
                        _api.progress_handler(_db, 1000, () => Number(++ticks > budget), null)
                        return _query(text, [], limit)
                                .then(({ names, rows }) => [names, ...rows])
                                .finally(_free)
                },
                async settle() {
                        if (_db && !_api.get_autocommit(_db)) await all('rollback')
                },
        }
}
