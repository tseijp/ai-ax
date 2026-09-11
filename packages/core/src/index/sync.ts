import * as Y from 'yjs'
import type { ActionDef, Side } from '../types'
type Wrap = (run: () => Promise<any>) => Promise<any>
export const createSync = (side: Side, actions: Map<string, ActionDef>) => {
        let _active = new Y.Doc()
        const _wired = new WeakSet<Y.Doc>()
        const _wraps = new WeakMap<Y.Doc, Wrap>()
        const _waiters = new Map<string, (value: any) => void>()
        const open = (doc?: Y.Doc, wrap?: Wrap) => {
                if (doc) _active = doc
                if (wrap) _wraps.set(_active, wrap)
                const d = _active
                if (_wired.has(d)) return
                _wired.add(d)
                const reqs = d.getMap<any>('act-req')
                const ress = d.getMap<any>('act-res')
                const respond = async (id: string) => {
                        const req = reqs.get(id)
                        const found = actions.get(req?.name)
                        if (!found || found.side !== side) return
                        reqs.delete(id)
                        const wrapped = _wraps.get(d) ?? ((run: () => Promise<any>) => run())
                        ress.set(id, { value: await wrapped(() => (open(d), found.run(req.input))) })
                }
                const resolve = (id: string) => {
                        const waiter = _waiters.get(id)
                        if (!waiter || !ress.has(id)) return
                        _waiters.delete(id)
                        waiter(ress.get(id).value)
                        ress.delete(id)
                }
                reqs.observe((e: any) => e.keysChanged.forEach(respond))
                ress.observe((e: any) => e.keysChanged.forEach(resolve))
        }
        return {
                open,
                data: <T = any>(name = 'tree'): Y.Map<T> => _active.getMap<T>(name),
                call(name: string, input?: any): Promise<any> {
                        const found = actions.get(name)
                        if (!found) return Promise.reject(new Error(`unknown action: ${name}`))
                        if (found.side === side || found.side === 'both') return (open(), Promise.resolve(found.run(input)))
                        return new Promise((res) => {
                                const id = crypto.randomUUID()
                                _waiters.set(id, res)
                                _active.getMap<any>('act-req').set(id, { name, input })
                        })
                },
        }
}
