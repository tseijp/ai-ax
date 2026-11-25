import { decode } from '@ai-ax/share'
import { CHECKED, MINTED, OPS } from '@ai-ax/server-ui-drive-share'
import { createTree } from '@ai-ax/server-ui-drive-executer-tree'
import type { Input } from '@ai-ax/server-ui-drive-share'

export const createExecuter = ({ store, doc, quota }: Input) => {
        const _tree = createTree(doc, quota)
        const _trace: any[][] = []
        let _isDebug = false
        const _guard = async (path: string, flags: number) => {
                const bare = path.replace(/\/$/, '')
                const isTaken = (flags & CHECKED) !== 0 && !!((await store.head(bare)) ?? (await store.head(`${bare}/`)))
                if (isTaken) throw new Error(`occupied: ${bare}`)
        }
        const _CODES: Record<string, (p4: any, p1: number, acc: any) => any> = {
                list: (prefix) => store.list(prefix),
                head: (path) => store.head(path),
                async move([from, to], flags) {
                        await _guard(to, flags)
                        const count = await store.move(from, to)
                        if (flags & CHECKED && count === 0) throw new Error(`missing: ${from}`)
                        return count
                },
                drop: (path) => store.drop(path),
                async put([path, body, meta], flags) {
                        await _guard(path, flags)
                        return store.put(path, body, flags & MINTED ? { ...meta, site: crypto.randomUUID() } : meta)
                },
                set: ([key, value]) => _tree.set(key, value),
                del: (key) => _tree.del(key),
                mirror: (_, isFull, acc) => _tree.mirror(acc, isFull === 1),
                usage: (_, __, acc) => _tree.usage(acc),
                say: (value, _, acc) => value ?? acc,
                fail: (text) => Promise.reject(new Error(text)),
        }
        return {
                stat: _tree.stat,
                async run(bytes: Uint8Array) {
                        const codes = decode(bytes)
                        const reg = { acc: null as any, last: null as any }
                        for (let pc = 0; pc < codes.length; pc++) {
                                const [op, p1, , , p4] = codes[pc]
                                const value = await _CODES[OPS[op]](p4, p1, OPS[op] === 'usage' ? reg.last : reg.acc)
                                if (_isDebug) _trace.push([pc, OPS[op], p1, p4])
                                if (OPS[op] === 'list') reg.last = value
                                if (value !== undefined) reg.acc = value
                        }
                        return reg.acc
                },
                debug: (isOn: boolean) => void (_isDebug = isOn),
                trace: () => _trace.splice(0),
        }
}
