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
                const code = f._sqlite3_prepare_v2(_db, at, size, _spot, _spot + _WORD)
                const [stmt, , rest] = new Int32Array(f.HEAPU8.buffer, _spot, 3)
                return { code, stmt, rest }
        }
        const _drop = () => {
                _kept.forEach((stmt) => f._sqlite3_finalize(stmt))
                _kept.clear()
        }
        const _keep = (text: string) => {
                const { code, stmt, isWhole } = _cells.word(text, (at, size) => {
                        const made = _made(at, size)
                        return { ...made, isWhole: made.rest === at + size }
                })
                if (code || !stmt || !isWhole) return void f._sqlite3_finalize(stmt)
                if (_kept.size === _MANY) _drop()
                _kept.set(text, stmt)
                return stmt
        }
        const _step = (stmt: number, params: any[], most: number, room: number): Found => {
                const rows: any[][] = []
                let left = room
                let code = SQLITE_ROW
                _cells.bind(stmt, params)
                while (code === SQLITE_ROW && rows.length < most && left >= 0) {
                        code = f._sqlite3_step(stmt)
                        if (code === SQLITE_ROW) rows.push(_cells.row(stmt))
                        if (code === SQLITE_ROW && room < Infinity) left -= rows[rows.length - 1].reduce((sum, value) => sum + _sizeOf(value), 0)
                }
                const out = code === SQLITE_ROW || code === SQLITE_DONE ? { value: rows } : _failed()
                f._sqlite3_reset(stmt)
                f._sqlite3_clear_bindings(stmt)
                return left < 0 ? { error: 'too large' } : out
        }
        const _each = (from: number, end: number, params: any[], most: number, room: number) => {
                const out = { error: undefined as string | undefined, names: [] as string[], rows: [] as any[][] }
                let at = from
                while (at < end && out.error === undefined) {
                        const { code, stmt, rest } = _made(at, end - at)
                        const { error, value } = code ? _failed() : stmt ? _step(stmt, params, most, room) : { value: out.rows, error: undefined }
                        if (stmt) out.names = _cells.names(stmt)
                        out.error = error
                        out.rows = value
                        f._sqlite3_finalize(stmt)
                        at = rest
                }
                return out
        }
        const all = (text: string, params: any[], most = Infinity, room = Infinity) => _cells.word(text, (at, size) => _each(at, at + size, params, most, room))
        return {
                all,
                db: () => _db,
                open(vfs: string, flags: number): Found {
                        _drop()
                        if (_db) f._sqlite3_close(_db)
                        const code = _cells.word('db', (name) => _cells.word(vfs, (at) => f._sqlite3_open_v2(name, _spot, flags, at)))
                        _db = new Int32Array(f.HEAPU8.buffer, _spot, 1)[0]
                        return code ? _failed() : { value: null }
                },
                sql(text: string, params: any[]): Found {
                        const stmt = _kept.get(text) ?? _keep(text)
                        if (stmt) return _step(stmt, params, Infinity, Infinity)
                        const { error, rows } = all(text, params)
                        return { error, value: rows }
                },
        }
}
