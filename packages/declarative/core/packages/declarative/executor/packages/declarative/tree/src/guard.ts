import * as Y from 'yjs'
import { createOwner } from '@ai-ax/share'
import { isRecalled } from './age.ts'

export const createGuard = (doc: Y.Doc, map: Y.Map<any>) => {
        const _told = new Set<string>()
        const _itemOf = (key: string) => (map as any)._map.get(key)
        const _tell = (key: string) => {
                const { deleted: isGone, id } = _itemOf(key)
                if (isGone) return _told.delete(key)
                return isRecalled(id.client) || _told.add(key)
        }
        const _isSeen = (key: string) => {
                let _item = _itemOf(key)
                while (_item && _item.id.client !== doc.clientID) _item = _item.origin && Y.getItem(doc.store, _item.origin)
                return !!_item
        }
        map.observe(({ changes, keysChanged }, { local }) => {
                if (local) return keysChanged.forEach(_tell)
                const _lost = [...changes.keys].filter(([key]) => _told.has(key) && !_isSeen(key))
                if (_lost.length) doc.transact(() => _lost.forEach(([key, { oldValue }]) => map.set(key, oldValue)))
        })
        return createOwner(doc)
}
