import type { NodeInput } from '@ai-ax/core-share'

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
        const _isOnly = () => [..._nodes.values()].filter((found) => found === side).length < 2
        const _bid = (key: string) => void (_bids.has(key) || _bids.set(key, id))
        const _claim = (key: string) => {
                const req = _reqs.get(key)
                if (req?.to === side && !_isOnly()) return _bid(key)
                if (!req || (req.to !== side && req.to !== id)) return
                _reqs.delete(key)
                _inbox.push([key, req])
        }
        const _award = (key: string) => {
                const to = _bids.get(key)
                if (!to || !key.startsWith(`${id}:`)) return
                const wait = _waits.get(key)
                const req = wait ? _reqs.get(key) : undefined
                const next = _nodes.has(to) ? to : req?.to
                if (wait && next) wait.to = next
                doc.transact(() => {
                        _bids.delete(key)
                        if (req && next) _reqs.set(key, { ...req, to: next })
                })
        }
        const _settle = (key: string) => {
                const wait = _waits.get(key)
                const res = _ress.get(key)
                if (!wait || !res) return
                _waits.delete(key)
                _ress.delete(key)
                if (res.error === undefined) return wait.done(res.value)
                wait.fail(new Error(res.error))
        }
        const _lose = (key: string) => {
                _waits.get(key)?.fail(new Error(_GONE))
                _waits.delete(key)
                _reqs.delete(key)
        }
        const _stay = () => void (_isClosed || _nodes.has(id) || _nodes.set(id, side))
        _reqs.observe((event) => event.keysChanged.forEach(_claim))
        _bids.observe((event) => event.keysChanged.forEach(_award))
        _ress.observe((event) => event.keysChanged.forEach(_settle))
        _nodes.observe(_stay)
        _stay()
        return {
                send(req: Request) {
                        const key = `${id}:${++_count}`
                        if (isAlone()) return Promise.reject(new Error(_GONE))
                        const sent = new Promise((done, fail) => _waits.set(key, { to: req.to, done, fail }))
                        _reqs.set(key, req)
                        return sent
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
