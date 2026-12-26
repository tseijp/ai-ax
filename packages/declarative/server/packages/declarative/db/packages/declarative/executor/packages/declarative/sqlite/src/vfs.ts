import { SQLITE_CANTOPEN, SQLITE_IOERR, SQLITE_IOERR_SHORT_READ, SQLITE_NOTFOUND, SQLITE_OK, SQLITE_OPEN_MAIN_DB } from 'wa-sqlite'
import type { Engine } from '@ai-ax/share'

const _PAGE = 4096

const _READ = [SQLITE_IOERR, SQLITE_OK, SQLITE_IOERR_SHORT_READ]

const _done = () => SQLITE_OK

const _none = (out: DataView) => (out.setInt32(0, 0, true), SQLITE_OK)

export const createVfs = (name: string, engine: Engine): any => {
        const _read = (from: number, data: Uint8Array) => {
                const _found = engine.call('page_read', from, data.length)
                data.set(engine.told(data.length))
                return _READ[_found]
        }
        const _write = (from: number, data: Uint8Array) => {
                engine.send(data)
                engine.call('page_write', from)
                return SQLITE_OK
        }
        return {
                name,
                xOpen: (_name: string, _file: number, flags: number, out: DataView) => {
                        if (!(flags & SQLITE_OPEN_MAIN_DB)) return SQLITE_CANTOPEN
                        out.setInt32(0, flags, true)
                        return SQLITE_OK
                },
                xRead: (_file: number, data: Uint8Array, from: number) => _read(from, data),
                xWrite: (_file: number, data: Uint8Array, from: number) => _write(from, data),
                xTruncate: (_file: number, size: number) => (engine.call('page_cut', size), SQLITE_OK),
                xFileSize: (_file: number, out: DataView) => (out.setBigInt64(0, BigInt(engine.call('page_size')), true), SQLITE_OK),
                xAccess: (_name: string, _flags: number, out: DataView) => _none(out),
                xCheckReservedLock: (_file: number, out: DataView) => _none(out),
                xFileControl: () => SQLITE_NOTFOUND,
                xSectorSize: () => _PAGE,
                xDeviceCharacteristics: () => 0,
                xClose: _done,
                xSync: _done,
                xLock: _done,
                xUnlock: _done,
                xDelete: _done,
        }
}
