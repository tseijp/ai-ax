import core from '#server-r2-executor.wasm'
import { createBoard, createEngine, createOwner, createPump, settled } from '@ai-ax/share'
import { isBinary, matchesOf, regexOf } from '@ai-ax/server-r2-executor-text'
import type { Input, Obj } from './types.ts'

const _KIND = { start: 0, answer: 1, reject: 2, sync: 3, changes: 4, fitting: 5 }

const _ORIGIN = 'r2'

const _OWNED = ['files/']

interface Ran {
        next?: [op: any, into: string]
        lane?: number
        value?: any
        lost?: Error
}

const _row = (it: Obj | null) => it && [it.path, it.size, it.date, it.kind ?? null, it.site ?? null, it.etag]

export const createExecutor = ({ store, doc, quota }: Input) => {
        const _engine = createEngine(core)
        const _board = createBoard(doc, _ORIGIN, false)
        const _own = createOwner(doc)
        const _waits: (() => void)[] = []
        let _lane = 0
        const _text = async (path: string, max: number | null) => {
                const _found = await store.get(path)
                if (!_found) return null
                const _said = await new Response(_found.body).text()
                return { text: _said.slice(0, max === null ? undefined : max + 1), size: _found.size, etag: _found.etag, site: _found.site ?? null, isBinary: isBinary(_said) }
        }
        const _scan = async (source: any[], isText = false): Promise<Obj[]> => {
                const _found = await store.list('')
                const _fits: number[] = _engine.ask(_KIND.fitting, [source, _found.map(({ path }) => path).join('\n'), isText])
                return _fits.map((at) => _found[at])
        }
        const _pump = createPump()
        const _DEVICES: Record<string, (args: any[]) => any> = {
                wait: () => new Promise<void>((free) => _waits.push(free)),
                async list() {
                        const _found = await store.list('')
                        _own(_OWNED)
                        return [quota, _found.map(_row)]
                },
                head: ([paths]) => Promise.all(paths.map((path: string) => store.head(path).then(_row))),
                text: ([path, max]) => _text(path, max),
                put: ([items]) => Promise.all(items.map(([path, body, meta]: [string, any, any]) => store.put(path, body, { ...meta, site: meta.site === true ? crypto.randomUUID() : undefined }).then(_row))),
                copy: ([from, to]) => store.copy(from, to).then(_row),
                move: ([from, to]) => store.move(from, to),
                shut: ([path]) => store.shut(path),
                erase: ([path]) => store.erase(path),
                drop: ([paths]) => Promise.all(paths.map((path: string) => store.drop(path))),
                async scan([source, hits]) {
                        const _got = await _scan(source)
                        return [_got.length, _got.slice(0, hits).map(({ path, size, date }) => ({ path, size, date }))]
                },
                async grep([pattern, source, hits, budget]) {
                        const _regex = await regexOf(pattern)
                        const _matches: string[] = []
                        let [_room, _isCut] = [budget as number, false]
                        if (!_regex) return null
                        for (const { path, size } of await _scan(source, true)) {
                                if (_matches.length > hits) break
                                _isCut ||= size > _room
                                if (size > _room) continue
                                const _hit = await _text(path, null)
                                if (_hit && !_hit.isBinary) _matches.push(...matchesOf(path, _hit.text, _regex, hits + 1 - _matches.length))
                                _room -= size
                        }
                        return [Math.min(_matches.length, hits), _matches.slice(0, hits), _isCut || _matches.length > hits]
                },
        }
        const _turned = (kind: number, lane: number, value: any): any[] => {
                const _late = _board.late()
                if (_late.length) _engine.ask(_KIND.sync, _late)
                const _ask = _engine.ask(kind, [lane, value])
                _board.write(_engine.ask(_KIND.changes, null))
                return _ask
        }
        return {
                async run(bytes: Uint8Array, held: number | null = null): Promise<Ran> {
                        const _line = held ?? _lane++
                        const _told = ({ error, value }: { error?: string; value?: any }) => (error === undefined ? _turned(_KIND.answer, _line, value) : _turned(_KIND.reject, _line, error))
                        const _last = await _pump.until(_DEVICES, _turned(_KIND.start, _line, bytes), _told)
                        if (_last[0] === 'next') return { next: _last[1], lane: _line }
                        _waits.splice(0).forEach((free) => free())
                        return _last[2] ? { lost: _last[2] } : { value: await settled(_last) }
                },
                debug: _pump.debug,
                trace: _pump.trace,
        }
}

export type * from './types.ts'
