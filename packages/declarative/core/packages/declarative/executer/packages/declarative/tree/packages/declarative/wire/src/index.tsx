import type { NodeInput } from '@ai-ax/core-share'

interface Wait {
        done: (value: any) => void
        fail: (error: any) => void
}

export const createWire = ({ doc, side, id }: NodeInput) => {
        const _nodes = doc.getMap('nodes')
        const _reqs = doc.getMap('req')
        const _ress = doc.getMap('res')
        const _waits = new Map<string, Wait>()
        const _inbox: [string, Uint8Array, any[]][] = []
        let _count = 0
        const _isMine = (to: string) => {
                const peers = [..._nodes.entries()].filter(([, found]) => found === side).map(([peer]) => peer)
                return to === id || (to === side && peers.sort()[0] === id)
        }
        const _claim = (key: string) => {
                const req = _reqs.get(key)
                if (!req || !_isMine(req.to)) return
                _reqs.delete(key)
                _inbox.push([key, req.code, req.regs ?? []])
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
        _reqs.observe((event: any) => event.keysChanged.forEach(_claim))
        _ress.observe((event: any) => event.keysChanged.forEach(_settle))
        _nodes.set(id, side)
        return {
                send(to: string, code: Uint8Array, regs: any[]) {
                        const key = `${id}:${++_count}`
                        const sent = new Promise((done, fail) => _waits.set(key, { done, fail }))
                        _reqs.set(key, { to, code, regs: Array.from(regs, (value) => value ?? null) })
                        return sent
                },
                inbox: () => _inbox.splice(0),
                reply: (key: string, value: any, error?: string) => void _ress.set(key, error === undefined ? { value: value ?? null } : { error }),
                scan: () => [..._reqs.keys()].forEach(_claim),
                peers: () => Object.fromEntries(_nodes.entries()),
                close: () => void _nodes.delete(id),
        }
}
