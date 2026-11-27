import { branch, decode, keep, resolve } from '@ai-ax/share'
import { OPS, isMain } from '@ai-ax/test-share'
import { createStore } from '@ai-ax/test-executor-store'
import { createWorld } from '@ai-ax/test-executor-world'
import { createJudge } from '@ai-ax/test-executor-judge'
import { differs, filled, hashOf, holdsIn, indexIn, smells } from '@ai-ax/test-executor-share'
import type { Code } from '@ai-ax/share'
import type { Ask, Cost, Facts, Out, Step } from '@ai-ax/test-share'

interface Trap {
        ask?: Ask
        value?: any
}

const _LOST = { ok: null, error: 'no node' }

export { hashOf }

export const createExecutor = () => {
        const _store = createStore()
        const _world = createWorld()
        const _judge = createJudge()
        let _codes: Code[] = []
        let _regs: any[] = []
        let _then: Step[] = []
        let _pc = 0
        const _to = (kind: string, node: string, rest: any[], lost: any): Trap => (_world.idOf(node) ? { ask: [kind, node, _world.idOf(node), ...rest] } : { value: lost })
        const _TRAPS: Record<string, (args: any[]) => Trap> = {
                boot([node, kind]) {
                        const id = node ? _world.boot(node, kind) : ''
                        return id ? { ask: ['boot', node, id, kind] } : { value: '' }
                },
                kill([node]) {
                        const id = _world.kill(node)
                        _store.cut(id)
                        return id ? { ask: ['kill', node, id] } : { value: '' }
                },
                call: ([node, vm, verb, payload = null]) => _to('call', node, [vm, verb, payload], _LOST),
                cast: ([node, vm, verb, payload = null]) => _to('cast', node, [vm, verb, payload], null),
                batch: ([node, verb, entries]) => _to('batch', node, [verb, entries ?? []], []),
                park: ([node]) => ({ ask: ['park', node] }),
                settle: ([node]) => ({ ask: ['settle', node] }),
                pause: ([ms]) => ({ ask: ['pause', ms] }),
        }
        const _CODES: Record<string, (args: any[]) => any> = {
                ..._store.codes,
                ..._world.codes,
                ..._judge.codes,
                bill: ([kind, tally, list = null]) => _judge.codes.bill([kind, kind.startsWith('wait.') ? tally : { ..._store.fresh(), wrote: tally.wrote }, list]),
                tick: (args) => void _then.push(..._world.codes.tick(args)),
                until: (args) => void _then.push(..._world.codes.until(args)),
                then: ([steps]) => void _then.push(...(steps ?? [])),
                say: ([value]) => value,
                hash: ([value]) => hashOf(value),
                has: ([hay, needle]) => holdsIn(hay, needle),
                find: ([hay, needle]) => indexIn(hay, needle),
                pick: ([list, at]) => list?.[at] ?? [],
                smell: ([error]) => smells(error),
                differ: ([a, b]) => differs(a, b),
                unless: () => undefined,
                if: () => undefined,
                jump: () => undefined,
        }
        const _run = (): Out => {
                while (_pc < _codes.length) {
                        const [op, , p2, p3, p4] = _codes[_pc]
                        const args = filled(resolve(p4, _regs), _world.read)
                        const next = branch(OPS[op], p2, args, _regs[0])
                        const trap = next < 0 ? _TRAPS[OPS[op]]?.(args) : undefined
                        if (trap?.ask) return { ask: trap.ask, ret: null, then: [] }
                        if (next < 0) keep(_regs, p3, trap ? trap.value : _CODES[OPS[op]](args))
                        _pc = next < 0 ? _pc + 1 : next
                }
                return { ask: null, ret: _regs[0], then: _then }
        }
        return {
                start(bytes: Uint8Array, at: number): Out {
                        _codes = decode(bytes)
                        _regs = []
                        _then = []
                        _pc = 0
                        _judge.step(at)
                        return _run()
                },
                resume(answer: any): Out {
                        keep(_regs, _codes[_pc][3], answer)
                        _pc++
                        return _run()
                },
                serve: (request: any[]) => _store.serve(request, _world.now() * 1000),
                parked: () => _store.parked().then(() => _store.held()),
                sums: (store: string) => _store.sums(store),
                now: () => _world.now(),
                facts: (): Facts => ({ ..._world.facts(), stores: Object.fromEntries(_store.names().map((name) => [name, _store.listed(name)])), held: _store.held() }),
                close: (cost: Cost) => ({ ..._judge.close(cost), store: _store.totals(_store.names().filter(isMain)) as any }),
        }
}
