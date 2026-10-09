import * as Y from 'yjs'
import type { Config } from '../types'
const hits = (list: string[]) => (key: string) => list.some((at) => (at.endsWith('/') ? key.startsWith(at) : key === at))
export const createState = (config: Config, data: () => Y.Map<any>) => {
        const _ui = config.ui ?? []
        const _drops = hits(_ui)
        const _managers = new WeakMap<object, Y.UndoManager>()
        const _capture = (tr: any) => {
                for (const keys of tr.changed.values()) for (const k of keys) if (k === null || !_drops(k)) return true
                return false
        }
        return {
                rows(head: string) {
                        const out: any[] = []
                        data().forEach((v, k) => k.startsWith(head) && !k.slice(head.length).includes('/') && out.push(v))
                        return out.sort((a, b) => (a?.pos ?? 0) - (b?.pos ?? 0))
                },
                history(options?: object) {
                        const map = data()
                        if (!_managers.has(map)) _managers.set(map, new Y.UndoManager(map, { captureTransaction: _capture, ...config.history, ...options } as any))
                        return _managers.get(map)!
                },
                snapshot(): Uint8Array {
                        const out = new Y.Doc()
                        const to = out.getMap<any>('tree')
                        out.transact(() => data().forEach((v, k) => !_drops(k) && to.set(k, v instanceof Y.AbstractType ? (v as any).clone() : v)))
                        return Y.encodeStateAsUpdate(out)
                },
                restore(buf?: Uint8Array | null, keep: string[] = _ui) {
                        const map = data()
                        const from = new Y.Doc()
                        const stays = hits(keep)
                        if (buf && buf.byteLength) Y.applyUpdate(from, new Uint8Array(buf))
                        map.doc!.transact(() => {
                                Array.from(map.keys()).forEach((k) => !stays(k) && map.delete(k))
                                from.getMap<any>('tree').forEach((v, k) => !stays(k) && map.set(k, v instanceof Y.AbstractType ? (v as any).clone() : v))
                        }, 'load')
                },
        }
}
