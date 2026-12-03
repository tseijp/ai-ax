import { concat } from '@ai-ax/share'
import { CHUNK, HEAD } from '@ai-ax/server-db-share'
import { HEADER, IMAGE, PATCH, decodePatch, encodeImage, encodePatch, offsetOf, pack, readHead, unpack } from '@ai-ax/server-db-executor-sqlite-page-store-codec'
import type { Pulled, Sheet, Store } from '@ai-ax/server-db-share'
import type { Head } from '@ai-ax/server-db-executor-sqlite-page-store-codec'

interface Image extends Head {
        key: number
}

export const createStorage = (store: Store, mirror?: Store) => {
        let _tags = ['', '']
        let _head = -1
        let _gen = 0
        let _isPatch = false
        let _image: Image | null = null
        let _unsure: any = null
        const _fail = (text: string) => Promise.reject(new Error(text))
        const _isSmall = () => !_image || (!_isPatch && _image.pages <= CHUNK)
        const _target = () => (_head < 0 ? 0 : _isPatch || _isSmall() ? _head : 1 - _head)
        const _adopt = (key: number, tag: string, gen: number, isPatch: boolean, image: Image | null) => {
                _tags = _tags.map((old, at) => (at === key ? tag : old))
                _head = key
                _gen = gen
                _isPatch = isPatch
                _image = image
                _unsure = null
        }
        const _whole = async (key: number, got: any, head: Head) => {
                const rest = got.bytes.length < head.size ? await store.get(key, got.bytes.length) : null
                if (rest && rest.tag !== got.tag) return _fail('store stale')
                return rest ? concat([got.bytes, rest.bytes]) : got.bytes
        }
        const _first = async (got: any, head: Head) => {
                const end = offsetOf(head, 1)
                if (!head.count || got.bytes.length < end) return null
                return unpack(got.bytes.subarray(offsetOf(head, 0), end))
        }
        const _confirm = async () => {
                const seen = _unsure ? await store.get(_unsure.key, 0, HEADER) : null
                const head = seen ? readHead(seen.bytes) : null
                if (!_unsure) return
                if (head?.gen === _unsure.gen && head.sum === _unsure.sum) return _adopt(_unsure.key, seen!.tag, _unsure.gen, _unsure.isPatch, _unsure.image)
                if ((seen?.tag ?? '') !== _tags[_unsure.key]) return _fail('store conflict')
                _unsure = null
        }
        const _commit = async (bytes: Uint8Array, sum: number, isPatch: boolean, image: Image | null) => {
                const key = _target()
                _unsure = { key, gen: _gen + 1, sum, isPatch, image: image ? { ...image, key: isPatch ? image.key : key } : null }
                const tag = await store.put(key, bytes, _tags[key])
                if (tag === null) return ((_unsure = null), _fail('store conflict'))
                _adopt(key, tag, _unsure.gen, isPatch, _unsure.image)
        }
        return {
                async pull(): Promise<Pulled> {
                        const gots = [await store.get(0, 0, HEAD), null as any]
                        const heads = [gots[0] ? readHead(gots[0].bytes) : null, null as Head | null]
                        const isLone = !heads[0] || (heads[0].kind === IMAGE && heads[0].pages <= CHUNK)
                        if (gots[0] && !heads[0]) return _fail('store corrupt')
                        gots[1] = isLone ? null : await store.get(1, 0, HEAD)
                        heads[1] = gots[1] ? readHead(gots[1].bytes) : null
                        if (gots[1] && !heads[1]) return _fail('store corrupt')
                        const top = heads[1] && heads[1].gen > heads[0]!.gen ? 1 : 0
                        const head = heads[top]
                        const base = head?.kind === PATCH ? heads[1 - top] : head
                        const isLinked = !head || head.kind === IMAGE || (base?.kind === IMAGE && gots[1 - top].tag === head.base)
                        if (!isLinked) return _fail('store diverged')
                        const body = head?.kind === PATCH ? await _whole(top, gots[top], head) : null
                        const patch = body ? await decodePatch(body, head!) : []
                        const key = head?.kind === PATCH ? 1 - top : top
                        const first = base ? await _first(gots[key], base) : null
                        if (!patch) return _fail('store corrupt')
                        _adopt(head ? top : -1, '', head?.gen ?? 0, head?.kind === PATCH, base ? { ...base, key } : null)
                        _tags = [gots[0]?.tag ?? '', gots[1]?.tag ?? '']
                        return { first, kept: base?.pages ?? 0, commit: head?.pages ?? 0, patch }
                },
                async chunk(index: number) {
                        const image = _image!
                        const part = await store.get(image.key, offsetOf(image, index), image.sizes[index])
                        if (!part || part.tag !== _tags[image.key]) return _fail('store stale')
                        return unpack(part.bytes)
                },
                async image() {
                        const image = _image!
                        const part = await store.get(image.key)
                        if (!part || part.tag !== _tags[image.key]) return _fail('store stale')
                        return Promise.all(image.sizes.map((size, index) => unpack(part.bytes.subarray(offsetOf(image, index), offsetOf(image, index) + size))))
                },
                async push(commit: number, sheets: Sheet[]) {
                        await _confirm()
                        if (_isSmall()) return _fail('store small')
                        const { bytes, sum } = await encodePatch(_gen + 1, commit, _tags[_image!.key], sheets)
                        await _commit(bytes, sum, true, _image)
                },
                async merge(commit: number, chunks: Uint8Array[]) {
                        await _confirm()
                        const parts: Uint8Array[] = []
                        for (const chunk of chunks) parts.push(await pack(chunk))
                        const { bytes, sum } = encodeImage(_gen + 1, commit, parts)
                        await _commit(bytes, sum, false, { ...readHead(bytes)!, key: 0 })
                },
                async mirror(commit: number, chunks: Uint8Array[]) {
                        const seen = mirror ? await mirror.get(0, 0, HEADER) : null
                        const parts: Uint8Array[] = []
                        for (const chunk of chunks) parts.push(await pack(chunk))
                        const { bytes } = encodeImage((seen ? (readHead(seen.bytes)?.gen ?? 0) : 0) + 1, commit, parts)
                        if (!mirror) return _fail('no mirror')
                        if ((await mirror.put(0, bytes, seen?.tag ?? '')) === null) return _fail('store conflict')
                        return { pages: commit, size: bytes.length }
                },
                stat: () => ({ base: _image?.pages ?? 0, gen: _gen, head: _head }),
        }
}
