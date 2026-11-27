import { admitted, dueOf, pooled } from '@ai-ax/test-executor-world-pool'
import { keyOf } from '@ai-ax/test-executor-share'
import type { Step } from '@ai-ax/test-share'
import type { Alarm } from '@ai-ax/test-executor-world-pool'

type Device = Record<string, (args: any[]) => any>

export const createWorld = () => {
        const _ids = new Map<string, string>()
        const _kinds: Record<string, string> = {}
        const _memo: Record<string, any> = {}
        const _pools: Record<string, Record<string, any[]>> = {}
        const _alarms = new Map<string, Alarm>()
        let _now = 0
        let _epoch = 0
        const _list = (key: any): any[] => _memo[keyOf(key)] ?? []
        const _fired = (end: number): Step[] => {
                const due = dueOf(_alarms, _now, end)
                const steps = due ? _alarms.get(due.name)!.steps : []
                if (!due) return [['clock', end]]
                _alarms.delete(due.name)
                return [['clock', due.at], ...steps, ['until', end]]
        }
        const codes: Device = {
                set: ([key, value]) => void (_memo[keyOf(key)] = value),
                push: ([key, value]) => void (_memo[keyOf(key)] = [..._list(key), value]),
                join: ([key, values]) => void (_memo[keyOf(key)] = [..._list(key), ...(values ?? [])]),
                shift([key]) {
                        const [head = '', ...rest] = _list(key)
                        _memo[keyOf(key)] = rest
                        return head
                },
                bump: ([key, by = 1]) => (_memo[keyOf(key)] = (_memo[keyOf(key)] ?? 0) + by),
                drop: ([head]) => void Object.keys(_memo).filter((key) => key.startsWith(keyOf(head))).forEach((key) => delete _memo[key]),
                learn: ([vm, payload, outcome]) => void (_pools[vm] = pooled(_pools[vm], payload, outcome)),
                admit: ([key, cases, outcomes]) => void (_memo[keyOf(key)] = admitted(_memo[keyOf(key)], cases, outcomes)),
                tick: ([seconds]) => _fired(_now + seconds),
                until: ([end]) => _fired(end),
                clock: ([at]) => void (_now = Math.max(_now, at)),
                alarm([name, delay, steps, mode = 'reset']) {
                        if (mode === 'keep' && _alarms.has(keyOf(name))) return
                        _alarms.set(keyOf(name), { at: _now + delay, steps })
                },
                disarm: ([head]) => void [..._alarms.keys()].filter((name) => name.startsWith(keyOf(head))).forEach((name) => _alarms.delete(name)),
        }
        return {
                codes,
                boot(node: string, kind: string) {
                        if (_ids.has(node)) return ''
                        _kinds[node] = kind
                        return _ids.set(node, `${node}#${++_epoch}`).get(node)!
                },
                kill(node: string) {
                        const id = _ids.get(node) ?? ''
                        _ids.delete(node)
                        return id
                },
                idOf: (node: string) => _ids.get(node) ?? '',
                read: (key: string) => _memo[key],
                now: () => _now,
                facts: () => ({ now: _now, alive: Object.fromEntries([..._ids.keys()].map((node) => [node, _kinds[node]])), kinds: { ..._kinds }, memo: { ..._memo }, pools: { ..._pools } }),
        }
}
