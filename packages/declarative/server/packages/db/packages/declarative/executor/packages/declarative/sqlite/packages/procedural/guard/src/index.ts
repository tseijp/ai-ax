import * as SQLite from 'wa-sqlite'

const _READS = [SQLite.SQLITE_SELECT, SQLite.SQLITE_READ, SQLite.SQLITE_FUNCTION, SQLite.SQLITE_RECURSIVE]

const _CHANGES = [SQLite.SQLITE_INSERT, SQLite.SQLITE_UPDATE, SQLite.SQLITE_DELETE, SQLite.SQLITE_CREATE_TABLE, SQLite.SQLITE_DROP_TABLE, SQLite.SQLITE_ALTER_TABLE, SQLite.SQLITE_CREATE_INDEX, SQLite.SQLITE_DROP_INDEX]

const _isSystem = (name: any) => typeof name === 'string' && name.startsWith('_')

const _read = (_: any, code: number) => (_READS.includes(code) ? SQLite.SQLITE_OK : SQLite.SQLITE_DENY)

const _write = (_: any, code: number, first: any, second: any) => {
        if (_READS.includes(code)) return SQLite.SQLITE_OK
        if (!_CHANGES.includes(code)) return SQLite.SQLITE_DENY
        return _isSystem(first) || _isSystem(second) ? SQLite.SQLITE_DENY : SQLite.SQLITE_OK
}

export const guardOf = (mode: number) => (mode ? _write : _read)
