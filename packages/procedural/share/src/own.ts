import { TREE } from './const.ts'
import type * as Y from 'yjs'

const _ENDS = /\/|$/g

const _isSame = (from: any, to: any) => JSON.stringify(from) === JSON.stringify(to)

export const createOwner = (doc: Y.Doc) => {
        const _map = doc.getMap<any>(TREE)
        const _heads = new Set<string>()
        const _isOwn = (key: string) => [...key.matchAll(_ENDS)].some(({ index }) => _heads.has(key.slice(0, index + 1)))
        _map.observe(({ changes }, { local }) => {
                const _lost = local ? [] : [...changes.keys].filter(([key, { oldValue }]) => _isOwn(key) && !_isSame(_map.get(key), oldValue))
                if (_lost.length) doc.transact(() => _lost.forEach(([key, { oldValue }]) => (oldValue === undefined ? _map.delete(key) : _map.set(key, oldValue))))
        })
        return (heads: string[]) => heads.forEach((head) => _heads.add(head))
}
