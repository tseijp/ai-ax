import type { NodeInput } from '@ai-ax/core-share'

interface Wait {
        done: (value: any) => void
        fail: (error: any) => void
}

interface Request {
        to: string
        code: Uint8Array
        at: number
        regs: any[]
}

export const createWire = ({ doc, side, id }: NodeInput) => {
        const _nodes = doc.getMap<string>('nodes')
        const _reqs = doc.getMap<Request>('req')
        const _ress = doc.getMap<any>('res')
        const _bids = doc.getMap<string>('bid')
        const _waits = new Map<string, Wait>()
        const _inbox: [string, Request][] = []
        let _count = 0
        const _isAlone = () => [..._nodes.values()].filter((found) => found === side).length < 2
        const _bid = (key: string) => void (_bids.has(key) || _bids.set(key, id))
        const _claim = (key: string) => {
                const req = _reqs.get(key)
                if (req?.to === side && !_isAlone()) return _bid(key)
                if (!req || (req.to !== side && req.to !== id)) return
                _reqs.delete(key)
                _inbox.push([key, req])
        }
        const _award = (key: string) => {
                const to = _bids.get(key)
                if (!to || !key.startsWith(`${id}:`)) return
                const req = _waits.has(key) ? _reqs.get(key) : undefined
                doc.transact(() => {
                        _bids.delete(key)
                        if (req) _reqs.set(key, { ...req, to })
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
        _reqs.observe((event) => event.keysChanged.forEach(_claim))
        _bids.observe((event) => event.keysChanged.forEach(_award))
        _ress.observe((event) => event.keysChanged.forEach(_settle))
        _nodes.set(id, side)
        return {
                send(req: Request) {
                        const key = `${id}:${++_count}`
                        const sent = new Promise((done, fail) => _waits.set(key, { done, fail }))
                        _reqs.set(key, req)
                        return sent
                },
                inbox: () => _inbox.splice(0),
                reply: (key: string, value: any, error?: string) => void _ress.set(key, error === undefined ? { value: value ?? null } : { error }),
                scan: () => [..._reqs.keys()].forEach(_claim),
                peers: () => Object.fromEntries(_nodes.entries()),
                close: () => void _nodes.delete(id),
        }
}
