import type { Cost, Kind, Outcome, Policy, World } from './types.ts'

export const OPS = ['say', 'unless', 'if', 'jump', 'set', 'push', 'join', 'shift', 'bump', 'drop', 'hash', 'has', 'find', 'pick', 'smell', 'differ', 'learn', 'admit', 'boot', 'kill', 'call', 'cast', 'park', 'settle', 'batch', 'tick', 'until', 'clock', 'alarm', 'disarm', 'fork', 'fail', 'hold', 'free', 'span', 'forget', 'tally', 'list', 'digest', 'check', 'bill', 'note', 'reach', 'mark', 'then', 'pause']

export const OP: Record<string, number> = Object.fromEntries(OPS.map((name, at) => [name, at]))

export const TWIN = "'"

export const PURE = '*'

export const PROBE = '?'

export const NONE: Outcome = { ok: null, error: '' }

export const PENDING = 'pending'

export const AXES = ['compile', 'replay', 'durable', 'atomic', 'writer', 'intact', 'robust', 'expect', 'available', 'count']

export const CLASSES = ['word', 'count', 'flag', 'words', 'table', 'none', 'skip']

export const USES = ['calm', 'crowd', 'long', 'bulk']

export const EVENTS = ['none', 'crash', 'fault', 'rival', 'restart']

const _KIND: Kind = { vm: '', store: '', mirror: '', load: null, flush: null, count: [1, 1], to: '', boot: -1, save: -1, feed: -1, twin: true, pure: false, volatile: false, skip: [] }

const _COST: Cost = { get: 1, head: 1, put: 12.5, list: 12.5, delete: 0, unit: 8388608, second: 4.444 }

const _POLICY: Policy = { idle: 28, max: 56, evict: 70, lag: 0 }

export const twinOf = (name: string) => (name ? `${name}${TWIN}` : '')

export const pureOf = (name: string) => (name ? `${name}${PURE}` : '')

export const probeOf = (name: string) => (name ? `${name}${PROBE}` : '')

export const isMain = (name: string) => ![TWIN, PURE, PROBE].some((mark) => name.split('#')[0].endsWith(mark))

export const baseOf = (name: string) => name.split('#')[0].replace(/['*?]$/, '')

export const worldOf = (given: any = {}): World => ({
        kinds: Object.fromEntries(Object.keys(given.kinds ?? {}).map((name) => [name, { ..._KIND, ...given.kinds[name] }])),
        cost: { ..._COST, ...given.cost },
        policy: { ..._POLICY, ...given.policy },
        cap: given.cap ?? 60000,
        bulk: given.bulk ?? [4, 400, 3000],
        fill: given.fill ?? [0, 1048576, 6291456],
        known: given.known ?? {},
        rivals: given.rivals ?? true,
})

export const failed = (error: any): Outcome => ({ ok: null, error: String(error?.message ?? error) || 'error' })
