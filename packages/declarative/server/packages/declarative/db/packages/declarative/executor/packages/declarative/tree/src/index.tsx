import type * as Y from 'yjs'

const _TURN = 'turn'

export const createTree = (doc: Y.Doc) => {
        const _view = doc.getMap<any[]>('view')
        const _alive = new Map<string, any[]>()
        const _isSame = (key: string) => JSON.stringify(_view.get(key)) === JSON.stringify(_alive.get(key))
        const _settle = (key: string) => {
                if (_isSame(key)) return 0
                if (_alive.has(key)) return (_view.set(key, _alive.get(key)!), 1)
                _view.delete(key)
                return -1
        }
        // @NOTE yjs の clock は delete だけでは進まない。delete だけの変更にも marker を write し、response を clock で待つ client が古い view のまま進まないようにする
        const _match = (keys: Iterable<string>) =>
                doc.transact(() => {
                        const _made = [...keys].map(_settle)
                        if (_made.includes(1) || !_made.includes(-1)) return
                        _alive.set(_TURN, [1])
                        _view.set(_TURN, [1])
                })
        // @NOTE hibernate で再作成された server は、client の同期で古い window の view を受信する。誰も更新しない key は削除し、server が持つ行と異なる key は write し直して、client に window を再要求させる (#44)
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
