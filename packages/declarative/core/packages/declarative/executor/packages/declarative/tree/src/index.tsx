import { TREE } from '@ai-ax/share'
import { createWire } from '@ai-ax/core-executor-tree-wire'
import type { NodeInput } from '@ai-ax/core-share'

type Write = [key: string, value?: any]

const _isUnder = (heads: string[], key: string) => heads.some((head) => key === head || ((head === '' || head.endsWith('/')) && key.startsWith(head)))

export const createTree = (input: NodeInput) => {
        const _wire = createWire(input)
        const _map = input.doc.getMap<any>(TREE)
        const _fans = new Set<() => void>()
        let _snap: Record<string, any> | null = null
        _map.observe(() => {
                _snap = null
                _fans.forEach((fan) => fan())
        })
        return {
                ..._wire,
                get: (key: string) => _map.get(key),
                set: (key: string, value: any) => void _map.set(key, value),
                write: (writes: Write[]) => input.doc.transact(() => writes.forEach((it) => (it.length === 1 ? _map.delete(it[0]) : _map.set(it[0], it[1])))),
                wipe(head: string) {
                        const keys = [..._map.keys()].filter((key) => key.startsWith(head))
                        input.doc.transact(() => keys.forEach((key) => _map.delete(key)))
                        return keys.length
                },
                dump(heads: string[]) {
                        const found = [..._map.entries()].filter(([key]) => _isUnder(heads, key))
                        return JSON.stringify(Object.fromEntries(found.sort(([a], [b]) => (a < b ? -1 : 1))))
                },
                load(text: any) {
                        const found: [string, any][] = typeof text === 'string' ? Object.entries(JSON.parse(text)) : []
                        input.doc.transact(() => found.forEach(([key, value]) => _map.set(key, value)))
                        return found.length
                },
                snap: () => (_snap ??= Object.fromEntries(_map.entries())),
                subscribe(fan: () => void) {
                        _fans.add(fan)
                        return () => void _fans.delete(fan)
                },
        }
}
