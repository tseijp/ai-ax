import type { Cost, Listing } from '@ai-ax/test-share'

export interface Bill {
        kind: string
        tally: any
        list: Listing | null
}

const _VERBS = ['get', 'head', 'put', 'list', 'delete'] as const

const _WAIT = 'wait.'

const _round = (value: number) => Math.round(value * 1000) / 1000

const _seen = ({ tally }: Bill, cost: Cost) => _VERBS.reduce((sum, verb) => sum + tally[verb] * cost[verb], tally.bytes / cost.unit)

const _whole = ({ kind, tally, list }: Bill, cost: Cost) => {
        const size = (list?.top ?? 0) / cost.unit
        if (kind === 'boot') return cost.get + size
        if (kind === 'flush' && tally.wrote > 0) return cost.put + size
        return 0
}

const _span = (from: any, to: any) => (typeof from === 'number' && typeof to === 'number' ? Math.max(0, to - from) : -1)

const _held = ({ tally }: Bill, cost: Cost) => Math.max(0, _span(tally.dirty, tally.now)) * cost.second + (tally.wrote > 0 ? cost.put : 0)

const _ideal = ({ kind, tally }: Bill, cost: Cost) => {
        const gap = _span(tally.fed, tally.now)
        if (gap < 0) return 0
        return kind === `${_WAIT}end` ? cost.put : Math.min(gap * cost.second, cost.put)
}

export const costOf = (bills: Bill[], cost: Cost): Record<string, number> => {
        const calls = bills.filter((bill) => !bill.kind.startsWith(_WAIT))
        const waits = bills.filter((bill) => bill.kind.startsWith(_WAIT))
        const kinds = [...new Set(calls.map((bill) => bill.kind))]
        const sum = (found: Bill[], of: (bill: Bill) => number, kind = '') => _round(found.filter((bill) => kind === '' || bill.kind === kind).reduce((total, bill) => total + of(bill), 0))
        const total = { observed: sum(calls, (bill) => _seen(bill, cost)), whole: sum(calls, (bill) => _whole(bill, cost)) }
        const wait = { held: sum(waits, (bill) => _held(bill, cost)), ideal: sum(waits, (bill) => _ideal(bill, cost)) }
        const parts = kinds.flatMap((kind) => [[`${kind}.observed`, sum(calls, (bill) => _seen(bill, cost), kind)], [`${kind}.whole`, sum(calls, (bill) => _whole(bill, cost), kind)], [`${kind}.count`, calls.filter((bill) => bill.kind === kind).length]])
        return { ...total, ratio: total.whole > 0 ? _round(total.observed / total.whole) : 0, ...wait, strain: wait.ideal > 0 ? _round(wait.held / wait.ideal) : 0, ...Object.fromEntries(parts) }
}
