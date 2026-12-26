import { SQLITE_DONE, SQLITE_ROW } from 'wa-sqlite'
import { createCells } from './cell'

const _MANY = 128

const _WORD = 8

export interface Found {
        error?: string
        value?: any
}

const _sizeOf = (value: any) => (typeof value === 'string' || value instanceof Uint8Array ? value.length : _WORD)

export const createStmts = (f: any) => {
        const _cells = createCells(f)
        const _spot = f._sqlite3_malloc(_WORD * 2)
        const _kept = new Map<string, number>()
        let _db = 0
        const _failed = (): Found => ({ error: _cells.text(f._sqlite3_errmsg(_db)) })
        const _made = (at: number, size: number) => {
                const _code = f._sqlite3_prepare_v2(_db, at, size, _spot, _spot + _WORD)
                const [_stmt, , _rest] = new Int32Array(f.HEAPU8.buffer, _spot, 3)
                return { code: _code, stmt: _stmt, rest: _rest }
        }
        const _drop = () => {
                _kept.forEach((stmt) => f._sqlite3_finalize(stmt))
                _kept.clear()
        }
        const _keep = (text: string) => {
                const { code: _code, stmt: _stmt, isWhole: _isWhole } = _cells.word(text, (at, size) => {
                        const _out = _made(at, size)
                        return { ..._out, isWhole: _out.rest === at + size }
                })
                if (_code || !_stmt || !_isWhole) return void f._sqlite3_finalize(_stmt)
                if (_kept.size === _MANY) _drop()
                _kept.set(text, _stmt)
                return _stmt
        }
        const _step = (stmt: number, params: any[], most: number, room: number): Found => {
                const _rows: any[][] = []
                let _left = room
                let _code = SQLITE_ROW
                _cells.bind(stmt, params)
                while (_code === SQLITE_ROW && _rows.length < most && _left >= 0) {
                        _code = f._sqlite3_step(stmt)
                        if (_code === SQLITE_ROW) _rows.push(_cells.row(stmt))
                        if (_code === SQLITE_ROW && room < Infinity) _left -= _rows[_rows.length - 1].reduce((sum, value) => sum + _sizeOf(value), 0)
                }
                const _out = _code === SQLITE_ROW || _code === SQLITE_DONE ? { value: _rows } : _failed()
                f._sqlite3_reset(stmt)
                f._sqlite3_clear_bindings(stmt)
                return _left < 0 ? { error: 'too large' } : _out
        }
        const _each = (from: number, end: number, params: any[], most: number, room: number) => {
                const _out = { error: undefined as string | undefined, names: [] as string[], rows: [] as any[][] }
                let _at = from
                while (_at < end && _out.error === undefined) {
                        const { code: _code, stmt: _stmt, rest: _rest } = _made(_at, end - _at)
                        const { error: _error, value: _value } = _code ? _failed() : _stmt ? _step(_stmt, params, most, room) : { value: _out.rows, error: undefined }
                        if (_stmt) _out.names = _cells.names(_stmt)
                        _out.error = _error
                        _out.rows = _value
                        f._sqlite3_finalize(_stmt)
                        _at = _rest
                }
                return _out
        }
        const all = (text: string, params: any[], most = Infinity, room = Infinity) => _cells.word(text, (at, size) => _each(at, at + size, params, most, room))
        return {
                all,
                db: () => _db,
                open(vfs: string, flags: number): Found {
                        _drop()
                        if (_db) f._sqlite3_close(_db)
                        const _code = _cells.word('db', (name) => _cells.word(vfs, (at) => f._sqlite3_open_v2(name, _spot, flags, at)))
                        _db = new Int32Array(f.HEAPU8.buffer, _spot, 1)[0]
                        return _code ? _failed() : { value: null }
                },
                sql(text: string, params: any[]): Found {
                        const _stmt = _kept.get(text) ?? _keep(text)
                        if (_stmt) return _step(_stmt, params, Infinity, Infinity)
                        const { error: _error, rows: _lines } = all(text, params)
                        return { error: _error, value: _lines }
                },
        }
}
