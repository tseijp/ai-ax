import { AsyncLocalStorage } from 'node:async_hooks'

interface Timer {
        scope: string
        at: number
        serial: number
        job: () => any
}

const _REAL = { setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout }

const _fnv = (text: string) => {
        let hash = 0x811c9dc5
        for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619)
        return (hash >>> 0).toString(16).padStart(8, '0')
}

export const wait = (ms: number, job: () => any) => _REAL.setTimeout(job, ms)

export const unwait = (timer: any) => _REAL.clearTimeout(timer)

export const createClock = (now: () => number, baseOf: (scope: string) => string) => {
        const _scope = new AsyncLocalStorage<string>()
        const _timers = new Map<any, Timer>()
        const _draws = new Map<string, number>()
        let _serial = 0
        let _state = 0x9e3779b9
        const scope = () => _scope.getStore() ?? ''
        const _arm = (job: (...args: any[]) => any, ms = 0, ...args: any[]) => {
                const handle = { ref: () => handle, unref: () => handle, hasRef: () => false }
                _timers.set(handle, { scope: scope(), at: now() + ms, serial: ++_serial, job: () => job(...args) })
                return handle
        }
        const _uuid = () => {
                const base = baseOf(scope())
                const count = _draws.set(base, (_draws.get(base) ?? 0) + 1).get(base)
                const hex = [0, 1, 2, 3].map((part) => _fnv(`${base}/${count}/${part}`)).join('')
                return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
        }
        const _due = (isHit: (timer: Timer) => boolean) => [..._timers].filter(([, timer]) => isHit(timer)).sort(([, a], [, b]) => a.at - b.at || a.serial - b.serial)
        return {
                scope,
                within: <T>(name: string, job: () => T): T => _scope.run(name, job),
                fire(name: string) {
                        const due = _due((timer) => timer.scope === name && timer.at <= now())
                        due.forEach(([handle]) => _timers.delete(handle))
                        due.forEach(([, timer]) => _scope.run(name, timer.job))
                        return due.length
                },
                drop: (name: string) => void _due((timer) => timer.scope === name).forEach(([handle]) => _timers.delete(handle)),
                overdue: (): string[] => [...new Set(_due((timer) => timer.at <= now()).map(([, timer]) => timer.scope))],
                next: (name: string): number => Math.min(..._due((timer) => timer.scope === name).map(([, timer]) => timer.at)),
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
