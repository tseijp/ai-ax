import { AsyncLocalStorage } from 'node:async_hooks'

interface Timer {
        scope: string
        at: number
        serial: number
        job: () => any
}

const _EPOCH = 1767225600000

const _wait = globalThis.setTimeout

const _soon = globalThis.setImmediate

const _REAL = { now: Date.now, random: Math.random, uuid: globalThis.crypto.randomUUID, timers: { setTimeout: _wait, setInterval: globalThis.setInterval, clearTimeout: globalThis.clearTimeout, clearInterval: globalThis.clearInterval } }

const _fnv = (text: string) => {
        let hash = 0x811c9dc5
        for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619)
        return (hash >>> 0).toString(16).padStart(8, '0')
}

export const hashOf = (value: any) => (parseInt(_fnv(JSON.stringify(value) ?? ''), 16) * 4096 + (parseInt(_fnv(`${JSON.stringify(value)}/`), 16) % 4096)).toString(36)

export const pause = (ms: number) => new Promise<void>((done) => void _wait(done, ms))

export const baseOf = (name: string) => name.split('#')[0]

export const createClock = () => {
        const _scope = new AsyncLocalStorage<string>()
        const _timers = new Map<any, Timer>()
        const _draws = new Map<string, number>()
        let _now = _EPOCH
        let _serial = 0
        let _state = 0x9e3779b9
        const now = () => _now
        const _area = () => _scope.getStore() ?? ''
        const _arm = (job: (...args: any[]) => any, ms = 0, ...args: any[]) => {
                const _handle = { ref: () => _handle, unref: () => _handle, hasRef: () => false }
                _timers.set(_handle, { scope: _area(), at: now() + ms, serial: ++_serial, job: () => job(...args) })
                return _handle
        }
        const _uuid = () => {
                const _base = baseOf(_area())
                const _count = _draws.set(_base, (_draws.get(_base) ?? 0) + 1).get(_base)
                const _hex = [0, 1, 2, 3].map((part) => _fnv(`${_base}/${_count}/${part}`)).join('')
                return `${_hex.slice(0, 8)}-${_hex.slice(8, 12)}-${_hex.slice(12, 16)}-${_hex.slice(16, 20)}-${_hex.slice(20, 32)}`
        }
        const _due = (isHit: (timer: Timer) => boolean) => [..._timers].filter(([, timer]) => isHit(timer)).sort(([, a], [, b]) => a.at - b.at || a.serial - b.serial)
        return {
                now,
                waits: (base: string) => [..._timers.values()].filter(({ scope }) => baseOf(scope) === base).length,
                within: <T>(name: string, job: () => T): T => _scope.run(name, job),
                fire(name: string) {
                        const _next = _due((timer) => timer.scope === name && timer.at <= now())
                        _next.forEach(([handle]) => _timers.delete(handle))
                        _next.forEach(([, timer]) => _scope.run(name, timer.job))
                },
                drop: (name: string) => void _due((timer) => timer.scope === name).forEach(([handle]) => _timers.delete(handle)),
                tick(seconds: number): string[] {
                        _now += seconds * 1000
                        return [...new Set(_due((timer) => timer.at <= now()).map(([, timer]) => timer.scope))]
                },
                // @NOTE tick は進めた後の時刻で timer をまとめて発火させる。lapse は timer ごとの時刻へ進めて、時刻順に 1 つずつ発火させる
                async lapse(seconds: number) {
                        const _end = _now + seconds * 1000
                        for (;;) {
                                await new Promise((done) => void _soon(done))
                                const [_first] = _due((timer) => baseOf(timer.scope) !== '' && timer.at <= _end)
                                if (!_first) return void (_now = _end)
                                _timers.delete(_first[0])
                                _now = Math.max(_now, _first[1].at)
                                _scope.run(_first[1].scope, _first[1].job)
                        }
                },
                // @NOTE tame の対。同じ process で前の simulation が止めた clock を、次の simulation の開始時に元へ戻す
                free() {
                        Date.now = _REAL.now
                        Math.random = _REAL.random
                        globalThis.crypto.randomUUID = _REAL.uuid
                        Object.assign(globalThis, _REAL.timers)
                },
                tame() {
                        Date.now = now
                        Math.random = () => (_state = (Math.imul(_state, 1664525) + 1013904223) >>> 0) / 4294967296
                        globalThis.crypto.randomUUID = _uuid as any
                        globalThis.setTimeout = _arm as any
                        globalThis.setInterval = _arm as any
                        globalThis.clearTimeout = ((handle: any) => void _timers.delete(handle)) as any
                        globalThis.clearInterval = globalThis.clearTimeout
                },
        }
}
