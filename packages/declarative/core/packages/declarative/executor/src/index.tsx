import { branch, decode, encode, keep, resolve } from '@ai-ax/share'
import { OPS, SIDE, SIDES, rebase } from '@ai-ax/core-share'
import { createTree } from '@ai-ax/core-executor-tree'
import { createLocks } from '@ai-ax/core-executor-lock'
import { filled, keyOf, refsOf } from '@ai-ax/core-executor-share'
import type { NodeInput } from '@ai-ax/core-share'
import type { Lock } from '@ai-ax/core-executor-lock'

export const createExecutor = (input: NodeInput) => {
        const _tree = createTree(input)
        const _locks = createLocks()
        const _devices = new Map<string, (payload: any) => any>()
        const _trace: any[][] = []
        let _isDebug = false
        const _CODES: Record<string, (p4: any, lock: Lock) => any> = {
                say: (value) => value,
                set: ([key, value]) => _tree.set(keyOf(key), value),
                del: (key) => _tree.del(keyOf(key)),
                wipe: (head) => _tree.wipe(keyOf(head)),
                dev: ([name, payload]) => (_devices.has(name) ? _devices.get(name)!(payload) : Promise.reject(new Error(`no device: ${name}`))),
                unless: () => undefined,
                dump: (heads) => _tree.dump(heads),
                load: (text) => _tree.load(text),
                if: () => undefined,
                jump: () => undefined,
                hold: (names, lock) => lock.hold(names).then(() => undefined),
                free: (_, lock) => lock.free(),
        }
        const _args = (p4: any, regs: any[]) => resolve(filled(p4, Object.fromEntries(refsOf(p4).map((key) => [key, _tree.get(key)]))), regs)
        const _hop = (lock: Lock, to: string, code: Uint8Array, regs: any[]) => {
                lock.free()
                return _tree.send(to, code, regs)
        }
        const _each = async (bytes: Uint8Array, seed: any[], lock: Lock, back: string) => {
                const codes = decode(bytes)
                const regs = seed.slice()
                for (let pc = 0; pc < codes.length; pc++) {
                        const [op, p1, p2, p3, p4, p5] = codes[pc]
                        if (p5 !== 0 && p5 !== SIDE[input.side]) return _hop(lock, back || SIDES[p5], encode(rebase(codes.slice(pc), -pc)), regs)
                        const args = _args(p4, regs)
                        const next = branch(OPS[op], p2, args, regs[0])
                        if (_isDebug) _trace.push([pc, OPS[op], p1, p2, p3, p4, p5])
                        if (next >= 0) pc = next - 1
                        if (next >= 0) continue
                        const value = await _CODES[OPS[op]](args, lock)
                        keep(regs, p3, value)
                }
                return regs[0]
        }
        const run = (bytes: Uint8Array, seed: any[] = [], back = '') => {
                const lock = _locks()
                return _each(bytes, seed, lock, back).finally(lock.free)
        }
        const pump = () => {
                _tree.scan()
                for (const [key, code, regs] of _tree.inbox()) void run(code, regs, key.slice(0, key.lastIndexOf(':'))).then((value) => _tree.reply(key, value), (error) => _tree.reply(key, null, String(error?.message ?? error)))
        }
        input.doc.on('afterTransaction', pump)
        return {
                run,
                pump,
                attach: (name: string, handler: (payload: any) => any) => void _devices.set(name, handler),
                get: _tree.get,
                set: _tree.set,
                snap: _tree.snap,
                subscribe: _tree.subscribe,
                peers: _tree.peers,
                debug: (isOn: boolean) => void (_isDebug = isOn),
                trace: () => _trace.splice(0),
                close() {
                        input.doc.off('afterTransaction', pump)
                        _tree.close()
                },
        }
}
