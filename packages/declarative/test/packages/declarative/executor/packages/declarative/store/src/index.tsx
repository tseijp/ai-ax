import { applyOf, callOf, digestOf, forkOf, listOf, sumsOf, takeOf, tallyOf } from '@ai-ax/test-executor-store-object'
import type { Call, Entry, Trap } from '@ai-ax/test-executor-store-object'

interface Parked {
        id: string
        node: string
        store: string
        apply: () => any
        resolve: (value: any) => void
        reject: (error: Error) => void
}

type Device = Record<string, (args: any[]) => any>

export const createStore = () => {
        const _stores = new Map<string, Map<string, Entry>>()
        const _log: Call[] = []
        const _spans = new Map<string, number>()
        const _signs = new Set<string>()
        const _dead = new Set<string>()
        const _faults: Trap[] = []
        const _holds: Trap[] = []
        let _parked: Parked | null = null
        let _wake = () => {}
        let _last: Call[] = []
        const _of = (store: string) => _stores.get(store) ?? _stores.set(store, new Map()).get(store)!
        const _signed = (call: Call) => {
                const sign = `${call.id}|${call.store}|${call.sign}`
                call.isRepeat = call.verb === 'get' && _signs.has(sign)
                _signs.add(sign)
                return call
        }
        const codes: Device = {
                fork([from, to, keys = null]) {
                        if (to) _stores.set(to, forkOf(from ? _of(from) : new Map(), _of(to), keys))
                },
                fail: ([store, verb, nth = 0, key = '']) => void _faults.push({ store, verb, nth, key: String(key) }),
                hold: ([store, verb = 'put', key = '']) => void _holds.push({ store, verb, nth: 0, key: String(key) }),
                free([mode = 'arrive']) {
                        const found = _parked
                        _parked = null
                        _holds.length = 0
                        if (!found) return ''
                        const isAlive = !_dead.has(found.id)
                        const out = mode === 'arrive' ? found.apply() : null
                        if (isAlive && mode === 'arrive') found.resolve(out)
                        if (isAlive && mode !== 'arrive') found.reject(new Error('lost request'))
                        return { node: found.node, store: found.store, isAlive, isApplied: mode === 'arrive' && out !== null }
                },
                span: ([node]) => void _spans.set(node, _log.length),
                forget: ([node]) => void [..._signs].filter((sign) => sign.startsWith(`${node}#`)).forEach((sign) => _signs.delete(sign)),
                tally: ([store, node, actor = node]) => tallyOf((_last = _log.slice(_spans.get(node) ?? 0).filter((call) => call.store === store && (actor === '' || call.node === actor)))),
                list: ([store]) => listOf(_of(store)),
                digest: ([store]) => (store ? digestOf(_of(store)) : ''),
        }
        return {
                codes,
                serve([verb, store, id, ...args]: any[], now: number): Promise<any> {
                        if (_dead.has(id)) return new Promise(() => {})
                        const call = _signed(callOf(verb, store, id, args, _of(store).get(String(args[0]))?.tag ?? ''))
                        const apply = () => applyOf(_of(store), call, args, 'e', now)
                        _log.push(call)
                        call.fault = takeOf(_faults, call)
                        if (call.fault === verb) return Promise.reject(new Error(`injected ${verb}`))
                        if (!call.fault && takeOf(_holds, call)) return new Promise((resolve, reject) => ((_parked = { id, node: call.node, store, apply, resolve, reject }), _wake()))
                        const out = apply()
                        if (call.fault) return Promise.reject(new Error(`injected ${verb} after write`))
                        return Promise.resolve(out)
                },
                cut: (id: string) => void _dead.add(id),
                parked: () => new Promise<void>((resolve) => (_parked ? resolve() : (_wake = resolve))),
                held: () => _parked?.node ?? '',
                names: () => [..._stores.keys()],
                listed: (store: string) => listOf(_of(store)),
                sums: (store: string) => sumsOf(_of(store)),
                fresh() {
                        const found = _last.filter((call) => !call.isBilled)
                        found.forEach((call) => (call.isBilled = true))
                        return tallyOf(found)
                },
                totals: (stores: string[]) => tallyOf(_log.filter((call) => stores.includes(call.store))),
        }
}
