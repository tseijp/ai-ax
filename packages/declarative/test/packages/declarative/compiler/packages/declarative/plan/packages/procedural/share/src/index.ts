import { SLOT, ins } from '@ai-ax/share'
import { OP, control, into, label, mute, reg } from '@ai-ax/test-share'
import type { Code } from '@ai-ax/share'
import type { Item } from '@ai-ax/test-share'

export const V: any = SLOT

export const { unless, when, jump } = control(OP)

export const R = { out: 1, io: 2, ls: 3, a: 4, b: 5, ha: 6, hb: 7, dump: 8, sum: 9, tmp: 10, ver: 11, probe: 12, fit: 13, pend: 14, bad: 15, pure: 16, at: 17, twin: 18, form: 19, d1: 20, d2: 21, free: 22, mate: 23, now: 24, diff: 25, firm: 26, span: 27 }

export const op = (name: string, ...args: any[]): Code => ins(OP[name], args)

export const put = (at: number, code: Code): Code => into(code, at)

export const r = (at: number, path = '') => reg(path ? `${at}.${path}` : `${at}`)

export const m = (...key: any[]) => ({ $m: key })

export const call = (node: any, vm: any, verb: string, payload: any = null): Code => op('call', node, vm, verb, payload)

export const hash = (at: number, value: any): Code => put(at, op('hash', value))

export const check = (axis: string, cond: any[], note: string, seen: any = null, known = ''): Code => op('check', axis, cond, note, known, seen)

export const ok = (at: number): any[] => [r(at, 'error'), '=', '']

export const open = (name: string): Item[] => [when([m(V.node, '.open'), '=', true], name), when([m(V.owner, '.open'), '=', true], name)]

export const dumped = (node: any, at: number, sum: number): Item[] => [put(at, call(node, V.vm, 'dump')), hash(sum, r(at, 'ok'))]

export const twice = (at: number, verb: string, name: string, node: any = V.node): Item[] => [put(at, call(node, V.vm, verb)), when([r(at, 'error'), '!=', ''], name), put(at, call(node, V.vm, verb)), label(name)]

export const read = (at: number, sum: number, name: string, node: any = V.node): Item[] => [...twice(at, 'dump', name, node), hash(sum, r(at, 'ok'))]

export const fresh = (node: any, name: string): Item[] => [mute(op('kill', node)), mute(op('boot', node, V.kind)), when([V.load, '!=', null], name), mute(call(node, V.vm, 'apply', V.load)), label(name)]

export const probed = (store: any, at: number, sum: number, name: string): Item[] => [op('fork', store, V.probeHome), ...fresh(V.probe, name), ...dumped(V.probe, at, sum)]

export const mirrored = (payload: any): Item[] => [put(R.twin, call(V.twin, V.vm, 'apply', payload)), mute(call(V.pure, V.vm, 'apply', payload))]

export { label, mute }

export type { Item }
