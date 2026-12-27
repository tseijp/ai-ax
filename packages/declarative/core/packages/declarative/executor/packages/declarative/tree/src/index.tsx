import { TREE, createOwner } from '@ai-ax/share'
import { createWire } from '@ai-ax/core-executor-tree-wire'
import { briefOf, recalled } from './age.ts'
import { createGuard } from './guard.ts'
import type { NodeInput } from '@ai-ax/core-executor-tree-wire'

type Write = [key: string, value?: any]

const _isUnder = (heads: string[], key: string) => heads.some((head) => key === head || ((head === '' || head.endsWith('/')) && key.startsWith(head)))

const _headOf = (key: string) => key.slice(0, key.indexOf('/') + 1)

export const createTree = (input: NodeInput) => {
        const _wire = createWire(input)
        const _map = input.doc.getMap<any>(TREE)
        const _fans = new Set<() => void>()
        let _snap: Record<string, any> | null = null
        _map.observe(() => {
                _snap = null
                _fans.forEach((fan) => fan())
        })
        const write = (writes: Write[]) => input.doc.transact(() => writes.forEach((it) => (it.length === 1 ? _map.delete(it[0]) : _map.set(it[0], it[1]))))
        const _own = input.side === 'server' ? createGuard(input.doc, _map) : null
        return {
                ..._wire,
                get: (key: string) => _map.get(key),
                set: (key: string, value: any) => void _map.set(key, value),
                write,
                wipe(head: string) {
                        const _keys = [..._map.keys()].filter((key) => key.startsWith(head))
                        _own?.([head])
                        write(_keys.map((key): Write => [key]))
                        return _keys.length
                },
                dump(heads: string[]) {
                        const _nameOf = (key: string) => (_isUnder(heads, key) || !heads.includes(briefOf(key)) ? key : briefOf(key))
                        const _found = [..._map.entries()].map(([key, value]): Write => [_nameOf(key), value]).filter(([key]) => _isUnder(heads, key))
                        return JSON.stringify(Object.fromEntries(_found.sort(([a], [b]) => (a < b ? -1 : 1))))
                },
                load(text: any, heads: string[]) {
                        const _found: Record<string, any> = typeof text === 'string' ? JSON.parse(text) : {}
                        const _gone = [..._map.keys()].filter((key) => _isUnder(heads, key) && !Object.hasOwn(_found, key))
                        const _made = Object.entries(_found).filter(([key, value]) => JSON.stringify(_map.get(key)) !== JSON.stringify(value))
                        _own?.(heads.length ? heads : Object.keys(_found).map(_headOf).filter(Boolean))
                        if (heads.length) write([..._gone.map((key): Write => [key]), ..._made])
                        else recalled(input.doc, _map, _made, input.isAlone?.() ?? false)
                        return Object.keys(_found).length
                },
                snap: () => (_snap ??= Object.fromEntries(_map.entries())),
                subscribe(fan: () => void) {
                        _fans.add(fan)
                        return () => void _fans.delete(fan)
                },
        }
}

export { newest } from './age.ts'

export type { NodeInput } from '@ai-ax/core-executor-tree-wire'
