import { TREE } from './const.ts'
import type * as Y from 'yjs'

type Change = [key: string, value: any]

export const createBoard = (doc: Y.Doc, origin: any, isEcho: boolean) => {
        const _map = doc.getMap<any>(TREE)
        const _late = new Set<string>(_map.keys())
        _map.observe(({ keysChanged }, { origin: from }) => {
                if (isEcho || from !== origin) keysChanged.forEach((key) => _late.add(key))
        })
        return {
                late(): Change[] {
                        const keys = [..._late]
                        _late.clear()
                        return keys.map((key) => [key, _map.get(key) ?? null])
                },
                write(changes: Change[]) {
                        const write = ([key, value]: Change) => (value === null ? _map.delete(key) : _map.set(key, value))
                        if (changes.length) doc.transact(() => changes.forEach(write), origin)
                },
                snap: (): Record<string, any> => Object.fromEntries(_map.entries()),
        }
}
