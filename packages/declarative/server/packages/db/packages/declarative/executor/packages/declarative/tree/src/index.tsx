import type * as Y from 'yjs'

export const createTree = (doc: Y.Doc) => {
        const _view = doc.getMap<any[]>('view')
        const _alive = new Map<string, any[]>()
        const _isSame = (key: string) => JSON.stringify(_view.get(key)) === JSON.stringify(_alive.get(key))
        const _settle = (key: string) => {
                if (_isSame(key)) return
                if (_alive.has(key)) return _view.set(key, _alive.get(key)!)
                _view.delete(key)
        }
        const _match = (keys: Iterable<string>) => doc.transact(() => [...keys].forEach(_settle))
        // @NOTE hibernate で作り直された server へは、client の同期で古い window の view が届く。誰も更新しない key は消し、server が持つ行と違う key は書き直して、client に window を再要求させる。再現は projects/dbms/test/wake.ts (#44)
        _view.observe((event) => {
                if (!event.transaction.local) _match(event.keysChanged)
        })
        return {
                write(changes: [string, any[] | null][]) {
                        changes.forEach(([key, row]) => (row ? _alive.set(key, row) : _alive.delete(key)))
                        if (changes.length) _match(changes.map(([key]) => key))
                },
                reset: () => _match(_view.keys()),
        }
}
