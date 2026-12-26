import type * as Y from 'yjs'

export interface NodeInput {
        doc: Y.Doc
        side: string
        id: string
        isAlone?: () => boolean
}

interface Wait {
        to: string
        done: (value: any) => void
        fail: (error: any) => void
}

export interface Request {
        to: string
        code: Uint8Array
        at: number
        regs: any[]
        who: string
}

const _GONE = 'no client'

export const createWire = ({ doc, side, id, isAlone = () => false }: NodeInput) => {
        const _nodes = doc.getMap<string>('nodes')
        const _reqs = doc.getMap<Request>('req')
        const _ress = doc.getMap<any>('res')
        const _bids = doc.getMap<string>('bid')
        const _waits = new Map<string, Wait>()
        const _inbox: [string, Request][] = []
        let _count = 0
        let _isClosed = false
        const _known = new Set<string>(_nodes.keys())
        const _isOnly = (of = side) => [..._nodes.values()].filter((found) => found === of).length < 2
        const _bid = (key: string) => void (_bids.has(key) || _bids.set(key, id))
        const _claim = (key: string) => {
                const _req = _reqs.get(key)
                if (_req?.to === side && !_isOnly()) return _bid(key)
                if (!_req || (_req.to !== side && _req.to !== id)) return
                _reqs.delete(key)
                _inbox.push([key, _req])
        }
        const _award = (key: string) => {
                const _to = _bids.get(key)
                if (!_to || !key.startsWith(`${id}:`)) return
                const _wait = _waits.get(key)
                const _isGiven = !!_wait && _nodes.has(_wait.to)
                const _req = _wait && !_isGiven ? _reqs.get(key) : undefined
                const _next = _nodes.has(_to) ? _to : _req?.to
                if (_wait && _next && !_isGiven) _wait.to = _next
                doc.transact(() => {
                        _bids.delete(key)
                        if (_req && _next) _reqs.set(key, { ..._req, to: _next })
                })
        }
        const _settle = (key: string) => {
                const _wait = _waits.get(key)
                const _res = _ress.get(key)
                if (!_wait || !_res) return
                _waits.delete(key)
                _ress.delete(key)
                if (_res.error === undefined) return _wait.done(_res.value)
                _wait.fail(new Error(_res.error))
        }
        const _lose = (key: string) => {
                _waits.get(key)?.fail(new Error(_GONE))
                _waits.delete(key)
                _reqs.delete(key)
        }
        const _renew = (key: string) => {
                const _of = _nodes.get(key)
                const _isBack = _known.has(key) && _of !== undefined
                void (_of === undefined ? _known.delete(key) : _known.add(key))
                if (!_isBack) return
                for (const [at, { to }] of [..._waits]) if ((to === key || (to === _of && _isOnly(_of))) && !_reqs.has(at) && !_ress.has(at)) _lose(at)
        }
        const _stay = () => void (_isClosed || _nodes.has(id) || _nodes.set(id, side))
        _reqs.observe((event) => event.keysChanged.forEach(_claim))
        _bids.observe((event) => event.keysChanged.forEach(_award))
        _ress.observe((event) => event.keysChanged.forEach(_settle))
        _nodes.observe((event) => {
                event.keysChanged.forEach(_renew)
                _stay()
        })
        _stay()
        return {
                send(req: Request) {
                        const _key = `${id}:${doc.clientID}-${++_count}`
                        if (isAlone()) return Promise.reject(new Error(_GONE))
                        const _sent = new Promise((done, fail) => _waits.set(_key, { to: req.to, done, fail }))
                        _reqs.set(_key, req)
                        return _sent
                },
                inbox: () => _inbox.splice(0),
                reply: (key: string, value: any, error?: string) => void _ress.set(key, error === undefined ? { value: value ?? null } : { error }),
                scan: () => [..._reqs.keys()].forEach(_claim),
                peers: () => Object.fromEntries(_nodes.entries()),
                leave(gone: string) {
                        _nodes.delete(gone)
                        for (const [key, { to }] of [..._waits]) if (to === gone || isAlone()) _lose(key)
                },
                close() {
                        _isClosed = true
                        _nodes.delete(id)
                },
        }
}
