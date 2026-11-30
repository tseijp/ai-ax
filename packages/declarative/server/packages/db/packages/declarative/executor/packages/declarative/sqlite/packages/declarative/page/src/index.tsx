import { SQLITE_CANTOPEN, SQLITE_IOERR, SQLITE_IOERR_SHORT_READ, SQLITE_NOTFOUND, SQLITE_OK, SQLITE_OPEN_MAIN_DB } from 'wa-sqlite'
import { CHUNK, PAGE } from '@ai-ax/server-db-share'
import { createStorage } from '@ai-ax/server-db-executor-sqlite-page-store'
import { chunkOf, isSame, sliceOf } from '@ai-ax/server-db-executor-sqlite-page-frame'
import type { Sheet, Store } from '@ai-ax/server-db-share'

const _ZERO = new Uint8Array(PAGE)

export const createPager = (store: Store, mirror?: Store) => {
        const _storage = createStorage(store, mirror)
        const _chunks = new Map<number, Uint8Array>()
        const _saved = new Map<number, Uint8Array>()
        const _dirty = new Map<number, Uint8Array>()
        const _faults = new Set<number>()
        let _count = 0
        let _kept = 0
        let _commit = 0
        const _base = (pgno: number) => {
                const chunk = _chunks.get(chunkOf(pgno))
                if (pgno > _kept) return _ZERO
                if (!chunk) return null
                return sliceOf(chunk, pgno)
        }
        const _find = (pgno: number) => _dirty.get(pgno) ?? _saved.get(pgno) ?? _base(pgno)
        const _cut = (count: number) => {
                _count = count
                _kept = Math.min(_kept, count)
                for (const pages of [_dirty, _saved]) for (const pgno of pages.keys()) if (pgno > count) pages.delete(pgno)
        }
        const _write = (pgno: number, data: Uint8Array) => {
                const clean = _saved.get(pgno) ?? _base(pgno)
                _count = Math.max(_count, pgno)
                if (clean && isSame(clean, data)) return void _dirty.delete(pgno)
                _dirty.set(pgno, data.slice())
        }
        const _whole = (index: number) => {
                const size = Math.min(CHUNK, _count - index * CHUNK)
                const out = new Uint8Array(size * PAGE)
                for (let slot = 0; slot < size; slot++) out.set(_find(index * CHUNK + slot + 1) ?? _ZERO, slot * PAGE)
                return out
        }
        const _reset = (chunks: Uint8Array[], kept: number, commit: number, patch: Sheet[]) => {
                for (const held of [_chunks, _saved, _dirty, _faults]) held.clear()
                chunks.forEach((bytes, index) => _chunks.set(index, bytes))
                patch.forEach(([pgno, bytes]) => _saved.set(pgno, bytes))
                _count = _commit = commit
                _kept = Math.min(kept, commit)
        }
        const _lack = () => Array.from({ length: Math.ceil(_kept / CHUNK) }, (_, index) => index).filter((index) => !_chunks.has(index))
        const _fill = async () => {
                const whole = _lack().length ? await _storage.image() : []
                _lack().forEach((index) => _chunks.set(index, whole[index]))
        }
        const vfs: any = {
                name: 'pager',
                xOpen: (_name: string, _file: number, flags: number, out: DataView) => {
                        if (!(flags & SQLITE_OPEN_MAIN_DB)) return SQLITE_CANTOPEN
                        out.setInt32(0, flags, true)
                        return SQLITE_OK
                },
                xRead: (_file: number, data: Uint8Array, offset: number) => {
                        const pgno = Math.floor(offset / PAGE) + 1
                        const page = pgno > _count ? null : _find(pgno)
                        if (pgno > _count) return (data.fill(0), SQLITE_IOERR_SHORT_READ)
                        if (!page) return (_faults.add(chunkOf(pgno)), SQLITE_IOERR)
                        data.set(page.subarray(offset % PAGE, (offset % PAGE) + data.length))
                        return SQLITE_OK
                },
                xWrite: (_file: number, data: Uint8Array, offset: number) => (_write(offset / PAGE + 1, data), SQLITE_OK),
                xTruncate: (_file: number, size: number) => (_cut(size / PAGE), SQLITE_OK),
                xFileSize: (_file: number, out: DataView) => (out.setBigInt64(0, BigInt(_count * PAGE), true), SQLITE_OK),
                xAccess: (_name: string, _flags: number, out: DataView) => (out.setInt32(0, 0, true), SQLITE_OK),
                xCheckReservedLock: (_file: number, out: DataView) => (out.setInt32(0, 0, true), SQLITE_OK),
                xFileControl: () => SQLITE_NOTFOUND,
                xSectorSize: () => PAGE,
                xDeviceCharacteristics: () => 0,
                xClose: () => SQLITE_OK,
                xSync: () => SQLITE_OK,
                xLock: () => SQLITE_OK,
                xUnlock: () => SQLITE_OK,
                xDelete: () => SQLITE_OK,
        }
        return {
                vfs,
                async pull() {
                        const { first, kept, commit, patch } = await _storage.pull()
                        _reset(first ? [first] : [], kept, commit, patch)
                },
                async mend() {
                        const faults = [..._faults].filter((index) => !_chunks.has(index))
                        _faults.clear()
                        for (const index of faults) _chunks.set(index, await _storage.chunk(index))
                        return faults.length
                },
                async push() {
                        const sheets = [...new Set([..._saved.keys(), ..._dirty.keys()])].sort((a, b) => a - b).map((pgno): Sheet => [pgno, _find(pgno)!])
                        await _storage.push(_count, sheets)
                        _reset([..._chunks].reduce<Uint8Array[]>((found, [index, bytes]) => ((found[index] = bytes), found), []), _kept, _count, sheets)
                },
                fetch: _fill,
                mirror: () => _storage.mirror(_count, Array.from({ length: Math.ceil(_count / CHUNK) }, (_, index) => _whole(index))),
                async merge() {
                        await _fill()
                        const parts = Array.from({ length: Math.ceil(_count / CHUNK) }, (_, index) => _whole(index))
                        await _storage.merge(_count, parts)
                        _reset(parts, _count, _count, [])
                },
                stat: () => ({ pages: _count, dirty: _dirty.size + Number(_count !== _commit), patch: _saved.size, next: _saved.size + _dirty.size + Number(_count !== _commit), ..._storage.stat() }),
        }
}
