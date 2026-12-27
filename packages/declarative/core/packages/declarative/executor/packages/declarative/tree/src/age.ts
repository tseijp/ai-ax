import type * as Y from 'yjs'

const _LIVE = 2 ** 48

const _LIVES = 31

const _AGES = 2 ** 32

const _SPAN = 2 ** 16

const _SECOND = 1000

const _BRIEF = '?'

export const newest = () => Math.floor((1 + Math.random() * _LIVES) * _LIVE)

export const isRecalled = (id: number) => id < _LIVE

const _oldest = () => (_AGES - Math.floor(Date.now() / _SECOND)) * _SPAN + Math.floor(Math.random() * _SPAN)

export const briefOf = (key: string) => _BRIEF + key

export const recalled = (doc: Y.Doc, map: Y.Map<any>, all: [key: string, value: any][], isAlone: boolean) => {
        const _isBrief = (key: string) => key.startsWith(_BRIEF)
        const _values = all.filter(([key]) => !isAlone || !_isBrief(key))
        const _own = doc.clientID
        doc.clientID = _oldest()
        doc.transact(() => _values.forEach(([key, value]) => map.set(_isBrief(key) ? key.slice(1) : key, value)))
        doc.clientID = _own
}
