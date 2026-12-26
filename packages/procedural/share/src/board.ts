import { TREE } from './const.ts'
import type * as Y from 'yjs'

type Change = [key: string, value: any]

export const createBoard = (doc: Y.Doc, origin: any, isEcho: boolean) => {
        const _map = doc.getMap<any>(TREE)
        const _late = new Set<string>(_map.keys())
        _map.observe(({ keysChanged }, { origin: from }) => {
                if (isEcho || from !== origin) keysChanged.forEach((key) => _late.add(key))
        })
        const _write = ([key, value]: Change) => (value === null ? _map.delete(key) : _map.set(key, value))
        return {
                late(heads: string[] = []): Change[] {
                        const _keys = [..._late].filter((key) => !heads.some((head) => key.startsWith(head)))
                        _late.clear()
                        return _keys.map((key) => [key, _map.get(key) ?? null])
                },
                write(changes: Change[]) {
                        if (changes.length) doc.transact(() => changes.forEach(_write), origin)
                },
                shift(moves: [from: string, to: string | null][]) {
                        const _made = new Map<string, any>()
                        const _now = (key: string) => (_made.has(key) ? _made.get(key) : (_map.get(key) ?? null))
                        const _under = (head: string) => [...new Set([..._map.keys(), ..._made.keys()])].filter((key) => (key === head || key.startsWith(`${head}/`)) && _now(key) !== null)
                        for (const [from, to] of moves) {
                                if (to !== null) _under(from).forEach((key) => _made.set(to + key.slice(from.length), _now(key)))
                                _under(from).forEach((key) => _made.set(key, null))
                        }
                        doc.transact(() => [..._made].filter(([key, value]) => (value === null ? _map.has(key) : !_map.has(key) || JSON.stringify(_map.get(key)) !== JSON.stringify(value))).forEach(_write), origin)
                },
                snap: (): Record<string, any> => Object.fromEntries(_map.entries()),
        }
}
