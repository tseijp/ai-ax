import { toOp } from '@ai-ax/server-db-compiler-share'
import { isCount, isFlag, isMarks, isName, isNames, isQuery, isRows, isSpan, isText, isWord } from '@ai-ax/server-db-compiler-parse-procedural-check'
import type { Op } from '@ai-ax/server-db-share'

const _SHAPES: Record<string, Record<string, (value: any) => boolean>> = {
        open: {},
        save: { light: isFlag },
        'page.add': { page: isName },
        'page.del': { page: isName },
        'page.name': { page: isName, name: isName },
        'row.add': { page: isName },
        'row.del': { page: isName, row: isCount },
        'col.add': { page: isName, col: isName },
        'col.del': { page: isName, col: isName },
        'col.name': { page: isName, col: isName, name: isName },
        cell: { id: isWord, page: isName, row: isCount, col: isName, text: isText, marks: isMarks },
        style: { id: isWord, page: isName, row: isCount, col: isName, name: isWord, value: isText },
        meta: { key: isWord, value: isText },
        window: { id: isWord, page: isName, top: isCount, size: isSpan },
        import: { page: isName, names: isNames, rows: isRows },
        undo: { id: isWord },
        redo: { id: isWord },
        sql: { text: isQuery },
        exec: { text: isQuery },
        leave: { id: isWord },
}

const _pick = (op: Op): Op => {
        if (!Object.hasOwn(_SHAPES, op.type)) throw new Error(`unknown op: ${op.type}`)
        const shape = _SHAPES[op.type]
        const bad = Object.keys(shape).find((key) => !shape[key](op[key]))
        if (bad) throw new Error(`invalid ${op.type}.${bad}`)
        return Object.fromEntries([['type', op.type], ...Object.keys(shape).map((key) => [key, op[key]])])
}

export const parse = (op: Op): Op => {
        if (op.type === 'echo') return { ..._pick(toOp(op.key, op.value)), isEcho: true }
        return _pick(op)
}

export const types = Object.keys(_SHAPES)
