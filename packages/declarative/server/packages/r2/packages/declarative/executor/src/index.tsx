import core from '#server-r2'
import { createBoard, createEngine, createPump, settled } from '@ai-ax/share'
import { isBinary, matchesOf, regexOf } from '@ai-ax/server-r2-executor-text'
import type { Input, Obj, Op } from '@ai-ax/server-r2-share'

const _KIND = { start: 1, answer: 2, reject: 3, sync: 4, changes: 5, explain: 6, normalize: 7, facts: 8, listing: 9, fitting: 10 }

const _ORIGIN = 'r2'

const _base = createEngine(core)

const _row = (it: Obj | null) => it && [it.path, it.size, it.date, it.kind ?? null, it.site ?? null, it.etag]

export const { OPS, types, ...LIMITS }: Record<string, any> = _base.ask(_KIND.facts, null)

export const listing = (): Record<string, any[][]> => _base.ask(_KIND.listing, null)

export const explain = (bytes: Uint8Array): any[][] => _base.ask(_KIND.explain, bytes)

export const normalize = (path: any): string => _base.ask(_KIND.normalize, path)

export const compile = (op: Op): Uint8Array => _base.compile(op)

export const createExecutor = ({ store, doc }: Input) => {
        const _engine = createEngine(core)
        const _board = createBoard(doc, _ORIGIN, false)
        const _waits: (() => void)[] = []
        let _lane = 0
        const _text = async (path: string, max: number | null) => {
                const found = await store.get(path)
                if (!found) return null
                const text = await new Response(found.body).text()
                return { text: text.slice(0, max === null ? undefined : max + 1), size: found.size, etag: found.etag, isBinary: isBinary(text) }
        }
        const _scan = async (source: any[]): Promise<Obj[]> => {
                const found = await store.list('')
                const fits: number[] = _base.ask(_KIND.fitting, [source, found.map(({ path }) => path).join('\n')])
                return fits.map((at) => found[at])
        }
        const _pump = createPump()
        const _DEVICES: Record<string, (args: any[]) => any> = {
                wait: () => new Promise<void>((free) => _waits.push(free)),
                list: async ([prefix]) => (await store.list(prefix)).map(_row),
                head: ([paths]) => Promise.all(paths.map((path: string) => store.head(path).then(_row))),
                text: ([path, max]) => _text(path, max),
                put: ([items]) => Promise.all(items.map((item: Parameters<typeof store.put>) => store.put(...item).then(_row))),
                move: ([from, to]) => store.move(from, to),
                drop: ([paths]) => Promise.all(paths.map((path: string) => store.drop(path))),
                async scan([source, hits]) {
                        const found = await _scan(source)
                        return [found.length, found.slice(0, hits).map(({ path, size, date }) => ({ path, size, date }))]
                },
                async grep([pattern, source, hits, budget]) {
                        const regex = await regexOf(pattern)
                        const matches: string[] = []
                        let room: number = budget
                        if (!regex) return null
                        for (const { path, size } of await _scan(source)) {
                                if (matches.length >= hits || (room -= size) < 0) break
                                const found = await _text(path, null)
                                if (found && !found.isBinary) matches.push(...matchesOf(path, found.text, regex, hits - matches.length))
                        }
                        return [matches.length, matches]
                },
        }
        const _turned = (kind: number, lane: number, value: any): any[] => {
                const late = _board.late()
                if (late.length) _engine.ask(_KIND.sync, late)
                const ask = _engine.ask(kind, [lane, value])
                _board.write(_engine.ask(_KIND.changes, null))
                return ask
        }
        return {
                async run(bytes: Uint8Array) {
                        const lane = _lane++
                        const ask = await _pump.until(_DEVICES, _turned(_KIND.start, lane, bytes), ({ error, value }) =>
                                error === undefined ? _turned(_KIND.answer, lane, value) : _turned(_KIND.reject, lane, error)
                        )
                        _waits.splice(0).forEach((free) => free())
                        return settled(ask)
                },
                debug: _pump.debug,
                trace: _pump.trace,
        }
}
