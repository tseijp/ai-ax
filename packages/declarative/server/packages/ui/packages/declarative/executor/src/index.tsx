import * as Y from 'yjs'
import { TREE, createBoard, read } from '@ai-ax/share'
import { ORIGIN } from '@ai-ax/server-ui-share'
import type { Input } from '@ai-ax/server-ui-share'

const _WRITES = 2

export const createExecutor = ({ doc }: Input) => {
        const _board = createBoard(doc, ORIGIN, true)
        const _undo = new Y.UndoManager(doc.getMap(TREE), { trackedOrigins: new Set([ORIGIN]), captureTimeout: 0 })
        const _CODES: ((arg: any) => any)[] = [
                (change) => _board.write([change]),
                (key) => _board.write([[key, null]]),
                (value) => value,
                (text) => {
                        throw new Error(text)
                },
                () => _undo.undo() !== null,
                () => _undo.redo() !== null,
        ]
        return {
                run(bytes: Uint8Array) {
                        const codes: [op: number, arg: any][] = read(bytes)
                        const writes = codes.filter(([op]) => op < _WRITES)
                        if (writes.length) doc.transact(() => writes.forEach(([op, arg]) => _CODES[op](arg)), ORIGIN)
                        const [op, arg] = codes[codes.length - 1]
                        return _CODES[op](arg)
                },
                late: _board.late,
                snap: _board.snap,
        }
}
