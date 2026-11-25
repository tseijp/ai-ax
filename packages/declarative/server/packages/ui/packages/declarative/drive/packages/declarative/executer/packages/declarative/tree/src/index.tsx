import { TREE } from '@ai-ax/share'
import { FILES } from '@ai-ax/server-ui-drive-share'
import { entriesOf, idOf, totalOf } from '@ai-ax/server-ui-drive-executer-tree-entry'
import type * as Y from 'yjs'
import type { Entry, Obj, Stat } from '@ai-ax/server-ui-drive-share'

export const createTree = (doc: Y.Doc, quota: number) => {
        const _map = doc.getMap<any>(TREE)
        const _keys = () => [..._map.keys()].filter((key) => key.startsWith(FILES))
        const _put = (entry: Entry) => void _map.set(`${FILES}${entry.id}`, entry)
        return {
                stat: (): Stat => ({ entries: _keys().map((key) => _map.get(key)), pins: _map.get('pins') ?? [], undo: _map.get('undo') ?? [], redo: _map.get('redo') ?? [] }),
                set: (key: string, value: any) => void _map.set(key, value),
                del: (key: string) => void _map.delete(key),
                mirror(found: Obj | Obj[] | null, isFull: boolean) {
                        const objects = Array.isArray(found) ? found : found ? [found] : []
                        const { own, implied } = entriesOf(objects)
                        const alive = new Set([...own, ...implied].map((entry) => `${FILES}${entry.id}`))
                        doc.transact(() => {
                                own.forEach(_put)
                                implied.filter((entry) => isFull || !_map.has(`${FILES}${entry.id}`)).forEach(_put)
                                if (!isFull) return
                                _keys().filter((key) => !alive.has(key)).forEach((key) => _map.delete(key))
                                _map.set('pins', (_map.get('pins') ?? []).filter((pin: string) => alive.has(`${FILES}${pin}`)))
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
