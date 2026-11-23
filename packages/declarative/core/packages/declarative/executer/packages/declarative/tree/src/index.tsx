import { createWire } from '@ai-ax/core-executer-tree-wire'
import type { NodeInput } from '@ai-ax/core-share'

export const createTree = (input: NodeInput) => {
        const _wire = createWire(input)
        const _map = input.doc.getMap('tree')
        const _fans = new Set<() => void>()
        let _snap: Record<string, any> = {}
        const _render = () => {
                _snap = Object.fromEntries(_map.entries())
                _fans.forEach((fan) => fan())
        }
        _map.observe(_render)
        _render()
        return {
                ..._wire,
                get: (key: string) => _map.get(key),
                set: (key: string, value: any) => void _map.set(key, value),
                del: (key: string) => void _map.delete(key),
                wipe(head: string) {
                        const keys = [..._map.keys()].filter((key: string) => key.startsWith(head))
                        input.doc.transact(() => keys.forEach((key) => _map.delete(key)))
                        return keys.length
                },
                snap: () => _snap,
                subscribe(fan: () => void) {
                        _fans.add(fan)
                        return () => void _fans.delete(fan)
                },
        }
}
