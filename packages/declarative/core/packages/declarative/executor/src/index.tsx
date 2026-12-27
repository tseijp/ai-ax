import core from '#core-executor.wasm'
import { createEngine, createPump, settled } from '@ai-ax/share'
import { createTree } from '@ai-ax/core-executor-tree'
import type { NodeInput } from '@ai-ax/core-executor-tree'

const _KIND = { start: 0, answer: 1, reject: 2, resume: 3, settle: 4 }

type Device = (payload: any, turn: number, from: string) => any

export const createExecutor = (input: NodeInput) => {
        const _engine = createEngine(core)
        const _tree = createTree(input)
        const _pump = createPump()
        const _devices = new Map<string, Device>()
        const _waits = new Map<number, () => void>()
        const _own = input.side === 'client' ? input.id : ''
        let _lane = 0
        _engine.ask(_KIND.settle, [input.side])
        const _turned = (kind: number, value: any[], held: any[] | null) => {
                const [_ask, _writes, _woken] = _engine.ask(kind, value, held)
                if (_writes.length) _tree.write(_writes)
                for (const lane of _woken) {
                        _waits.get(lane)?.()
                        _waits.delete(lane)
                }
                return _ask
        }
        const _DEVICES: Record<string, (args: any[], own: [lane: number, back: string, who: string]) => any> = {
                dev: async ([[name, payload]], [lane, _, who]) => {
                        const _device = _devices.get(name)
                        return _device ? _device(payload, lane, who) : Promise.reject(new Error(`no device: ${name}`))
                },
                get: ([keys]) => ({ value: keys.map(_tree.get) }),
                wipe: ([head]) => ({ value: _tree.wipe(head) }),
                dump: ([[heads]]) => ({ value: _tree.dump(heads) }),
                load: async ([[text, heads]]) => _tree.load(text, heads),
                wait: (_, [lane]) => new Promise<void>((free) => _waits.set(lane, free)),
                send: ([to, code, at, regs], [, back, who]) => _tree.send({ to: back || to, code, at, regs, who }),
        }
        const _run = async (kind: number, args: any[], back: string, who: string) => {
                const _line = _lane++
                const _held: any[] = []
                const _told = ({ error, value }: { error?: string; value?: any }) => {
                        if (error !== undefined) return _turned(_KIND.reject, [_line, error], null)
                        return _turned(_KIND.answer, value === undefined ? [_line] : [_line, value], _held)
                }
                return settled(await _pump.until(_DEVICES, _turned(kind, [_line, ...args], _held), _told, [_line, back, who]))
        }
        const pump = () => {
                _tree.scan()
                for (const [key, { code, at, regs, who }] of _tree.inbox()) {
                        const _done = Promise.resolve().then(() => _run(_KIND.resume, [code, at, regs], key.slice(0, key.lastIndexOf(':')), who))
                        void _done.then((value) => _tree.reply(key, value), (error) => _tree.reply(key, null, String(error?.message ?? error)))
                }
        }
        input.doc.on('afterTransaction', pump)
        return {
                run: (bytes: Uint8Array, given: Record<string, any> = {}, from = '') => _run(_KIND.start, [bytes, given], from === _own ? '' : from, from || _own),
                pump,
                attach: (name: string, handler: Device) => void _devices.set(name, handler),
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

export { newest } from '@ai-ax/core-executor-tree'
