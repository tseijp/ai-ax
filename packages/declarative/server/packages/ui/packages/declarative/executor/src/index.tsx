import * as Y from 'yjs'
import { TREE, decode } from '@ai-ax/share'
import { OPS, ORIGIN } from '@ai-ax/server-ui-share'
import type { Input } from '@ai-ax/server-ui-share'

const _WRITES = ['set', 'del']

export const createExecutor = ({ doc }: Input) => {
        const _map = doc.getMap<any>(TREE)
        const _undo = new Y.UndoManager(_map, { trackedOrigins: new Set([ORIGIN]), captureTimeout: 0 })
        const _trace: any[][] = []
        let _isDebug = false
        const _CODES: Record<string, (p4: any) => any> = {
                set: ([key, value]) => void _map.set(key, value),
                del: (key) => void _map.delete(key),
                say: (value) => value,
                fail: (text) => {
                        throw new Error(text)
                },
                undo: () => _undo.undo() !== null,
                redo: () => _undo.redo() !== null,
        }
        return {
                run(bytes: Uint8Array) {
                        const codes = decode(bytes)
                        const writes = codes.filter(([op]) => _WRITES.includes(OPS[op]))
                        if (_isDebug) codes.forEach(([op, ...operands], addr) => _trace.push([addr, OPS[op], ...operands]))
                        doc.transact(() => writes.forEach(([op, , , , p4]) => _CODES[OPS[op]](p4)), ORIGIN)
                        return codes.filter(([op]) => !_WRITES.includes(OPS[op])).reduce((_: any, [op, , , , p4]) => _CODES[OPS[op]](p4), undefined)
                },
                snap: (): Record<string, any> => Object.fromEntries(_map.entries()),
                debug: (isOn: boolean) => void (_isDebug = isOn),
                trace: () => _trace.splice(0),
        }
}
