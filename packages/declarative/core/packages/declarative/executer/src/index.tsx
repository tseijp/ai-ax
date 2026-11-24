import { decode, encode } from '@ai-ax/share'
import { OPS, SIDE, SIDES, rebase } from '@ai-ax/core-share'
import { createTree } from '@ai-ax/core-executer-tree'
import { isEmpty, refsOf, resolve } from '@ai-ax/core-executer-share'
import type { NodeInput } from '@ai-ax/core-share'

export const createExecuter = (input: NodeInput) => {
        const _tree = createTree(input)
        const _devices = new Map<string, (payload: any) => any>()
        const _trace: any[][] = []
        let _isDebug = false
        const _CODES: Record<string, (p4: any) => any> = {
                say: (value) => value,
                set: ([key, value]) => _tree.set(key, value),
                del: (key) => _tree.del(key),
                wipe: (head) => _tree.wipe(head),
                dev: ([name, payload]) => (_devices.has(name) ? _devices.get(name)!(payload) : Promise.reject(new Error(`no device: ${name}`))),
                unless: () => undefined,
                dump: (heads) => _tree.dump(heads),
                load: (text) => _tree.load(text),
        }
        const _each = async (bytes: Uint8Array, seed: any) => {
                const codes = decode(bytes)
                const reg = { out: undefined as any, acc: seed }
                for (let pc = 0; pc < codes.length; pc++) {
                        const [op, p1, p2, , p4, p5] = codes[pc]
                        const found = Object.fromEntries(refsOf(p4).map((key) => [key, _tree.get(key)]))
                        if (p5 !== 0 && p5 !== SIDE[input.side]) return _tree.send(SIDES[p5], encode(rebase(codes.slice(pc), -pc)), reg.acc)
                        const value = await _CODES[OPS[op]](resolve(p4, found, reg.acc))
                        if (_isDebug) _trace.push([pc, OPS[op], p2, p4, p5])
                        if (OPS[op] === 'unless' && isEmpty(reg.acc)) pc = p2 - 1
                        if (value !== undefined && p1 === 0) reg.acc = reg.out = value
                }
                return reg.out
        }
        const run = (bytes: Uint8Array, seed: any = null) => _each(bytes, seed)
        const pump = () => {
                _tree.scan()
                for (const [key, code, acc] of _tree.inbox()) void run(code, acc).then((value) => _tree.reply(key, value), (error) => _tree.reply(key, null, String(error?.message ?? error)))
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
