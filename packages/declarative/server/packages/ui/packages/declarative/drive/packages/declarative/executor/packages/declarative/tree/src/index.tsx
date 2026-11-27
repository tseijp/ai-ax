import { TREE } from '@ai-ax/share'
import { FILES } from '@ai-ax/server-ui-drive-share'
import { entriesOf, idOf, totalOf } from '@ai-ax/server-ui-drive-executor-tree-entry'
import { freeId, missing, moved, repinned, under } from '@ai-ax/server-ui-drive-executor-tree-name'
import type * as Y from 'yjs'
import type { Entry, Obj, Op } from '@ai-ax/server-ui-drive-share'

export const createTree = (doc: Y.Doc, quota: number) => {
        const _map = doc.getMap<any>(TREE)
        const _keys = () => [..._map.keys()].filter((key) => key.startsWith(FILES))
        const _entries = (): Entry[] => _keys().map((key) => _map.get(key))
        const _pins = (): string[] => _map.get('pins') ?? []
        const _put = (entry: Entry) => void _map.set(`${FILES}${entry.id}`, entry)
        const _under = (id: string) => under(_entries(), id)
        return {
                find: (id: string): Entry | null => _map.get(`${FILES}${id}`) ?? null,
                free: (name: string, dir: string) => freeId(_entries(), name, dir),
                missing: (id: string) => missing(_entries(), id),
                under: _under,
                set: (key: string, value: any) => void _map.set(key, value),
                shift(from: string, to: string) {
                        const found = _under(from)
                        doc.transact(() => {
                                found.forEach((entry) => _map.delete(`${FILES}${entry.id}`))
                                found.forEach((entry) => _put(moved(entry, from, to)))
                                _map.set('pins', repinned(_pins(), from, to))
                        })
                        return found.length
                },
                purge(id: string) {
                        const found = _under(id)
                        doc.transact(() => {
                                found.forEach((entry) => _map.delete(`${FILES}${entry.id}`))
                                _map.set('pins', repinned(_pins(), id, null))
                        })
                        return found.length
                },
                pin(id: string) {
                        const isPinned = _pins().includes(id)
                        _map.set('pins', isPinned ? _pins().filter((pin) => pin !== id) : [..._pins(), id])
                        return !isPinned
                },
                push: (stack: string, op: Op, depth: number) => void _map.set(stack, [...(_map.get(stack) ?? []), op].slice(-depth)),
                pop(stack: string): Op | null {
                        const held: Op[] = _map.get(stack) ?? []
                        if (held.length > 0) _map.set(stack, held.slice(0, -1))
                        return held[held.length - 1] ?? null
                },
                mirror(found: Obj | Obj[] | null, isFull: boolean) {
                        const objects = Array.isArray(found) ? found : found ? [found] : []
                        const { own, implied } = entriesOf(objects)
                        const alive = new Set([...own, ...implied].map((entry) => `${FILES}${entry.id}`))
                        doc.transact(() => {
                                own.forEach(_put)
                                implied.filter((entry) => isFull || !_map.has(`${FILES}${entry.id}`)).forEach(_put)
                                if (!isFull) return
                                _keys().filter((key) => !alive.has(key)).forEach((key) => _map.delete(key))
                                _map.set('pins', _pins().filter((pin) => alive.has(`${FILES}${pin}`)))
                        })
                        if (Array.isArray(found)) return own.length
                        return found ? (own.find((entry) => entry.id === idOf(found)) ?? null) : null
                },
                usage(found: Obj[]) {
                        _map.set('storage', { used: totalOf(found), total: quota })
                        return _map.get('storage')
                },
        }
}
