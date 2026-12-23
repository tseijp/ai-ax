import { SQLITE_BLOB, SQLITE_NULL, SQLITE_TEXT } from 'wa-sqlite'

const _KEEP = -1

const _LONG = 2 ** 63

const _coder = new TextEncoder()

const _reader = new TextDecoder()

export const createCells = (f: any) => {
        const _sent = (bytes: Uint8Array, turn: (at: number) => any) => {
                const at = f._sqlite3_malloc(bytes.length + 1)
                f.HEAPU8.set(bytes, at)
                f.HEAPU8[at + bytes.length] = 0
                const out = turn(at)
                f._sqlite3_free(at)
                return out
        }
        const word = (text: string, turn: (at: number, size: number) => any) => {
                const bytes = _coder.encode(text)
                return _sent(bytes, (at) => turn(at, bytes.length))
        }
        const _num = (stmt: number, at: number, value: number) => {
                if ((value | 0) === value) return f._sqlite3_bind_int(stmt, at, value)
                if (!Number.isInteger(value) || value >= _LONG || value < -_LONG) return f._sqlite3_bind_double(stmt, at, value)
                const long = BigInt(value)
                f._sqlite3_bind_int64(stmt, at, Number(long & 0xffffffffn), Number(long >> 32n))
        }
        const _bind = (stmt: number, at: number, value: any) => {
                if (typeof value === 'number') return _num(stmt, at, value)
                if (typeof value === 'string') return word(value, (from, size) => f._sqlite3_bind_text(stmt, at, from, size, _KEEP))
                if (value instanceof Uint8Array) return _sent(value, (from) => f._sqlite3_bind_blob(stmt, at, from, value.length, _KEEP))
                f._sqlite3_bind_null(stmt, at)
        }
        const _bytes = (stmt: number, at: number) => {
                const from = f._sqlite3_column_blob(stmt, at)
                return f.HEAPU8.subarray(from, from + f._sqlite3_column_bytes(stmt, at))
        }
        const _cell = (stmt: number, at: number) => {
                const kind = f._sqlite3_column_type(stmt, at)
                if (kind === SQLITE_NULL) return null
                if (kind === SQLITE_TEXT) return _reader.decode(_bytes(stmt, at))
                return kind === SQLITE_BLOB ? _bytes(stmt, at).slice() : f._sqlite3_column_double(stmt, at)
        }
        const text = (from: number) => _reader.decode(f.HEAPU8.subarray(from, f.HEAPU8.indexOf(0, from)))
        const _each = (stmt: number, one: (stmt: number, at: number) => any) => Array.from({ length: f._sqlite3_column_count(stmt) }, (_, at) => one(stmt, at))
        return {
                word,
                text,
                names: (stmt: number): string[] => _each(stmt, (stmt, at) => text(f._sqlite3_column_name(stmt, at))),
                row: (stmt: number): any[] => _each(stmt, _cell),
                bind(stmt: number, params: any[]) {
                        const count = f._sqlite3_bind_parameter_count(stmt)
                        params.slice(0, count).forEach((value, at) => _bind(stmt, at + 1, value))
                },
        }
}
