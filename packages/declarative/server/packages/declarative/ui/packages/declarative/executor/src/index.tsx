import type * as Y from 'yjs'
import { createBoard, read } from '@ai-ax/share'

export interface Input {
        doc: Y.Doc
}

export const ORIGIN = 'ui'

const _WRITES = 3

const _LOG = 5

export const createExecutor = ({ doc }: Input) => {
        const _board = createBoard(doc, ORIGIN, true)
        let _log: [from: object, to: object] | null = null
        const _CODES: ((arg: any) => any)[] = [
                (change) => _board.write([change]),
                (key) => _board.write([[key, null]]),
                (moves) => _board.shift(moves),
                (value) => value,
                (text) => {
                        throw new Error(text)
                },
        ]
        return {
                run(bytes: Uint8Array) {
                        const _codes: [_op: number, _arg: any][] = read(bytes)
                        const _writes = _codes.filter(([_op]) => _op < _WRITES)
                        if (_writes.length) doc.transact(() => _writes.forEach(([_op, _arg]) => _CODES[_op](_arg)), ORIGIN)
                        _log = _codes.find(([_op]) => _op === _LOG)?.[1] ?? null
                        const [_op, _arg] = _codes[_codes.length - 1]
                        return _CODES[_op](_arg)
                },
                log: () => _log,
                late: _board.late,
                snap: _board.snap,
        }
}
