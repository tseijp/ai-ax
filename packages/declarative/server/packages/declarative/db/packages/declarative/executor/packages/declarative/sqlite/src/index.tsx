import SQLiteESMFactory from 'wa-sqlite/dist/wa-sqlite.mjs'
import { createStmts } from './stmt'
import { createVfs } from './vfs'
import type { Engine } from '@ai-ax/share'
import type { Found } from './stmt'

const _NAME = 'pager'

const _FLAGS = 0x2 | 0x4 | 0x8000

const _WRITES = [9, 18, 23]

const _PRAGMA = 19

const _LIMITS = [0, 8]

const _PATTERN = 256

const _STEPS = 10

const _guard = (codes: number[], own: string[]) => (_: any, code: number, one: string | null) => {
        const name = (one ?? '').toLowerCase()
        const isOwn = _WRITES.includes(code) && own.some((head) => name.startsWith(head))
        const isShut = code === _PRAGMA && name !== 'table_info'
        return Number(isOwn || isShut || !codes.includes(code))
}

export const createSqlite = (wasm: WebAssembly.Module, engine: Engine) => {
        let _f: any = null
        let _stmts: any = null
        const _boot = async () => {
                const _instantiateWasm = (imports: WebAssembly.Imports, done: (instance: WebAssembly.Instance) => WebAssembly.Exports) => done(new WebAssembly.Instance(wasm, imports))
                // @MEMO locateFile を消さないこと。無いと emscripten が new URL(..., import.meta.url) を実行し、import.meta.url が undefined になる bundle 済みの workerd (deploy 環境) で TypeError になる (#53)
                _f = await SQLiteESMFactory({ instantiateWasm: _instantiateWasm, locateFile: (file: string) => file })
                _f.registerVFS(createVfs(_NAME, engine), true)
                _stmts = createStmts(_f)
        }
        const _limited = (sizes: number[]) => _LIMITS.map((id, at) => _f._sqlite3_limit(_stmts.db(), id, sizes[at]))
        return {
                async open(): Promise<Found> {
                        if (!_f) await _boot()
                        const _out = _stmts.open(_NAME, _FLAGS)
                        if (!_out.error) _f._RegisterExtensionFunctions(_stmts.db())
                        return _out
                },
                sql: ([text, params]: any[]): Found => _stmts.sql(text, params ?? []),
                read([text, [most, steps, room], codes, own]: any[]): Found {
                        let _left = steps
                        const _old = _limited([room, _PATTERN])
                        _f.setAuthorizer(_stmts.db(), _guard(codes, own), null)
                        _f.progressHandler(_stmts.db(), _STEPS, () => Number((_left -= _STEPS) < 0), null)
                        const { error: _error, names: _names, rows: _rows } = _stmts.all(text, [], most, room)
                        _f.setAuthorizer(_stmts.db(), null, null)
                        _f.progressHandler(_stmts.db(), 0, null, null)
                        _limited(_old)
                        return { error: _error, value: [_names, ...(_rows ?? [])] }
                },
        }
}
