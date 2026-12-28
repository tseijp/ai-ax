import { hashOf } from './clock.ts'

interface Held {
        key: string
        bytes: Uint8Array
        etag: string
        at: number
        meta: any
}

const _bytesOf = async (value: any): Promise<Uint8Array> => {
        if (typeof value === 'string') return new TextEncoder().encode(value)
        return value instanceof Uint8Array ? value.slice() : new Uint8Array(await new Response(value ?? '').arrayBuffer())
}

const _tagOf = (onlyIf: any, header: string, name: string) => (typeof onlyIf?.get === 'function' ? onlyIf.get(header) : onlyIf?.[name])?.replace(/"/g, '') ?? null

const _headOf = ({ key, bytes, etag, at, meta }: Held) => ({ key, etag, size: bytes.length, httpEtag: `"${etag}"`, version: etag, uploaded: new Date(at), customMetadata: meta.customMetadata ?? {}, httpMetadata: meta.httpMetadata ?? {} })

const _bodyOf = (held: Held, bytes: Uint8Array) => {
        const _answer = () => new Response(bytes as any)
        return { ..._headOf(held), body: _answer().body, arrayBuffer: () => _answer().arrayBuffer(), text: () => _answer().text(), json: () => _answer().json(), blob: () => _answer().blob() }
}

export const createStore = (now: () => number) => {
        const _held = new Map<string, Held>()
        const _seen: ((isMet: boolean) => void)[] = []
        const _frees: (() => void)[] = []
        let [_fault, _left, _calls, _puts] = ['', 1, 0, 0]
        const _met = (kind: string) => {
                if (_fault !== kind || --_left > 0) return
                _fault = ''
                throw new Error(`store is down: ${kind}`)
        }
        const _stalled = () => {
                if (_fault !== 'hold' || --_left > 0) return
                _fault = ''
                _seen.splice(0).forEach((seen) => seen(true))
                return new Promise<void>((free) => void _frees.push(free))
        }
        const _put = async (key: string, value: any, options: any = {}) => {
                const _bytes = await _bytesOf(value)
                const [_match, _none] = [_tagOf(options.onlyIf, 'if-match', 'etagMatches'), _tagOf(options.onlyIf, 'if-none-match', 'etagDoesNotMatch')]
                const _old = _held.get(key)
                _met('before')
                if ((_match && _old?.etag !== _match) || (_none && _old)) return null
                const _had = { key, bytes: _bytes, etag: hashOf([key, now(), ++_puts]), at: now(), meta: options }
                _held.set(key, _had)
                _met('after')
                return _headOf(_had)
        }
        const _found = (key: string) => {
                _met('read')
                return _held.get(key)
        }
        const _raw = {
                put: _put,
                async get(key: string, { range }: any = {}) {
                        const _kept = _found(key)
                        const _from = range?.offset ?? 0
                        if (_kept && range && _from >= _kept.bytes.length) throw new Error('the requested range is not satisfiable')
                        return _kept ? _bodyOf(_kept, _kept.bytes.slice(_from, range?.length ? _from + range.length : undefined)) : null
                },
                async head(key: string) {
                        const _kept = _found(key)
                        return _kept ? _headOf(_kept) : null
                },
                delete: async (keys: string | string[]) => void [keys].flat().forEach((key) => _held.delete(key)),
                async list({ prefix = '' }: any = {}) {
                        const _got = [..._held.values()].filter((held) => held.key.startsWith(prefix)).sort((a, b) => (a.key < b.key ? -1 : 1))
                        return { objects: _got.map(_headOf), truncated: false, delimitedPrefixes: [] }
                },
        }
        // @NOTE call は nth 回目の呼び出しを何も実行せずに失敗させ、done は実行してから失敗させる (before、after、read は次の put と read だけ)。hold は nth 回目の呼び出しを free まで待機させ、その間に別の操作を interleave させる (held は待機させた時に true、待機させる前に fail を設定し直した時に false を返す)
        const bucket = Object.fromEntries(Object.entries(_raw).map(([name, run]: [string, (...args: any[]) => Promise<any>]) => [name, (...args: any[]) => Promise.resolve(void _calls++).then(() => _met('call')).then(_stalled).then(() => run(...args)).then((out) => (_met('done'), out))])) as typeof _raw
        return {
                bucket,
                texts(files: string[]) {
                        const _read = ({ key, bytes, etag, meta }: Held) => [key.slice(key.indexOf('/') + 1), [new TextDecoder().decode(bytes), meta.httpMetadata?.contentType ?? '', etag, Boolean(meta.customMetadata?.site)]]
                        const _isOwn = (key: string) => !key.endsWith('/') && !key.startsWith('.') && files.includes(key.slice(key.indexOf('/') + 1))
                        return Object.fromEntries([..._held.values()].filter(({ key, bytes }) => _isOwn(key) && !bytes.includes(0)).map(_read))
                },
                peek: (keys: string[]) => keys.map((key) => new TextDecoder().decode(_held.get(key)!.bytes)),
                puts: () => _puts,
                keys: () => [..._held.keys()].sort(),
                calls: () => _calls,
                fail(kind: string, nth = 1) {
                        _seen.splice(0).forEach((seen) => seen(false))
                        ;[_fault, _left, _calls] = [kind, nth, 0]
                },
                held: () => new Promise<boolean>((seen) => void _seen.push(seen)),
                free: () => void _frees.shift()?.(),
        }
}
