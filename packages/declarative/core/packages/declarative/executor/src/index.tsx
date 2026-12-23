import core from '#core'
import { createEngine, createPump, settled } from '@ai-ax/share'
import { createTree } from '@ai-ax/core-executor-tree'
import type { Item, NodeInput } from '@ai-ax/core-share'

const _KIND = { start: 1, resume: 2, answer: 3, reject: 4, bind: 5, explain: 6, cost: 7, ops: 8, settle: 9 }

const _base = createEngine(core)

export const OPS: string[] = _base.ask(_KIND.ops, [])

export const compile = (items: Item[], sides: Record<string, string>): Uint8Array => _base.compile([items, sides])

export const bind = (bytes: Uint8Array, input: Record<string, any>): Uint8Array => _base.ask(_KIND.bind, [bytes, input])

export const explain = (bytes: Uint8Array): any[][] => _base.ask(_KIND.explain, [bytes])

export const cost = (bytes: Uint8Array): number => _base.ask(_KIND.cost, [bytes])

export const createExecutor = (input: NodeInput) => {
        const _engine = createEngine(core)
        const _tree = createTree(input)
        const _pump = createPump()
        const _devices = new Map<string, (payload: any) => any>()
        const _waits = new Map<number, () => void>()
        let _lane = 0
        _engine.ask(_KIND.settle, [input.side])
        const _turned = (kind: number, value: any[], held: any[]) => {
                const [ask, writes, woken] = _engine.ask(kind, value, held)
                if (writes.length) _tree.write(writes)
                for (const lane of woken) {
                        _waits.get(lane)?.()
                        _waits.delete(lane)
                }
                return ask
        }
        const _DEVICES: Record<string, (args: any[], own: [lane: number, back: string]) => any> = {
                dev: async ([[name, payload]]) => {
                        const device = _devices.get(name)
                        return device ? device(payload) : Promise.reject(new Error(`no device: ${name}`))
                },
                get: ([keys]) => ({ value: keys.map(_tree.get) }),
                wipe: ([head]) => ({ value: _tree.wipe(head) }),
                dump: ([heads]) => ({ value: _tree.dump(heads) }),
                load: async ([text]) => _tree.load(text),
                wait: (_, [lane]) => new Promise<void>((free) => _waits.set(lane, free)),
                send: ([to, code, at, regs], [, back]) => _tree.send({ to: back || to, code, at, regs }),
        }
        const _run = async (kind: number, args: any[], back: string) => {
                const lane = _lane++
                const held: any[] = []
                const told = ({ error, value }: { error?: string; value?: any }) => {
                        if (error !== undefined) return _turned(_KIND.reject, [lane, error], held)
                        return _turned(_KIND.answer, value === undefined ? [lane] : [lane, value], held)
                }
                return settled(await _pump.until(_DEVICES, _turned(kind, [lane, ...args], held), told, [lane, back]))
        }
        const pump = () => {
                _tree.scan()
                for (const [key, { code, at, regs }] of _tree.inbox()) {
                        const done = Promise.resolve().then(() => _run(_KIND.resume, [code, at, regs], key.slice(0, key.lastIndexOf(':'))))
                        void done.then((value) => _tree.reply(key, value), (error) => _tree.reply(key, null, String(error?.message ?? error)))
                }
        }
        input.doc.on('afterTransaction', pump)
        return {
                run: (bytes: Uint8Array, given: Record<string, any> = {}) => _run(_KIND.start, [bytes, given], ''),
                pump,
                attach: (name: string, handler: (payload: any) => any) => void _devices.set(name, handler),
                get: _tree.get,
                set: _tree.set,
                snap: _tree.snap,
                subscribe: _tree.subscribe,
                peers: _tree.peers,
                leave: _tree.leave,
                debug: _pump.debug,
                trace: _pump.trace,
                close() {
                        input.doc.off('afterTransaction', pump)
                        _tree.close()
                },
        }
}
