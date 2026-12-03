import { toOp } from '@ai-ax/server-db-compiler-share'
import { isBefore, isCount, isEqual, isFlag, isList, isMarks, isName, isNames, isOrder, isPicks, isQuery, isRecord, isRows, isSpan, isSql, isSteps, isText, isValues, isWord } from '@ai-ax/server-db-compiler-parse-check'
import type { Op } from '@ai-ax/server-db-share'
import type { Field } from '@ai-ax/server-db-compiler-parse-check'

const _SHAPES: Record<string, Record<string, Field>> = {
        open: {},
        save: { light: [isFlag, false] },
        verify: {},
        publish: {},
        absorb: { page: [isName], names: [isNames], rows: [isRows] },
        'page.add': { page: [isName] },
        'page.del': { page: [isName] },
        'page.name': { page: [isName], name: [isName] },
        'page.copy': { page: [isName], name: [isName] },
        'row.add': { id: [isWord, 'none'], page: [isName], at: [isCount, 0] },
        'row.del': { id: [isWord, 'none'], page: [isName], row: [isCount] },
        'row.clear': { page: [isName], row: [isCount] },
        'col.add': { page: [isName], col: [isName], before: [isBefore, ''] },
        'col.del': { page: [isName], col: [isName] },
        'col.name': { page: [isName], col: [isName], name: [isName] },
        'col.clear': { page: [isName], col: [isName] },
        cell: { id: [isWord, 'none'], page: [isName], row: [isCount], col: [isName], text: [isText, null], marks: [isMarks, []] },
        style: { id: [isWord, 'none'], page: [isName], row: [isCount], col: [isName], name: [isWord], value: [isText, null] },
        meta: { key: [isWord], value: [isText, null] },
        window: { id: [isWord], page: [isName], top: [isCount, 1], skip: [isCount, 0], size: [isSpan], first: [isSpan, 64], cols: [isPicks, null], scan: [isList, []], by: [isOrder, '_id'], desc: [isFlag, false], num: [isFlag, false], equal: [isEqual, null], search: [isText, null] },
        import: { page: [isName], names: [isNames], rows: [isRows] },
        undo: { id: [isWord] },
        redo: { id: [isWord] },
        leave: { id: [isWord] },
        sql: { text: [isQuery] },
        exec: { text: [isQuery] },
        query: { text: [isSql], params: [isValues, []], names: [isRecord, {}] },
        apply: { steps: [isSteps] },
        'echo.cell': { page: [isName], row: [isCount], col: [isName], text: [isText, null], marks: [isMarks, []] },
        'echo.style': { page: [isName], row: [isCount], col: [isName], name: [isWord], value: [isText, null] },
        'echo.row': { page: [isName], row: [isCount], isAlive: [isFlag], names: [isList], values: [isValues] },
}

const _DERIVES: Record<string, (vars: Op) => object> = {
        window: ({ cols, equal, search, by, desc }) => ({ cols: cols ?? [], isFirst: cols === null, col: equal?.[0] ?? '_id', value: equal?.[1] ?? null, isAll: !equal, find: search ? search.toLowerCase() : null, isSorted: by !== '_id' || desc }),
        apply: ({ steps }) => ({ steps: steps.map(([text, params = [], names = {}]: any[]) => [text, params, names]) }),
}

const _pick = (op: Op): Op => {
        if (!Object.hasOwn(_SHAPES, op.type)) throw new Error(`unknown op: ${op.type}`)
        const shape = _SHAPES[op.type]
        const vars: Op = Object.fromEntries([['type', op.type], ...Object.keys(shape).map((key) => [key, op[key] ?? shape[key][1] ?? null])])
        const bad = Object.keys(shape).find((key) => !shape[key][0](vars[key]))
        if (bad) throw new Error(`invalid ${op.type}.${bad}`)
        return { ...vars, ..._DERIVES[op.type]?.(vars) }
}

export const parse = (op: Op): Op => _pick(op.type === 'echo' ? toOp(op.key, op.value) : op)

export const types = [...Object.keys(_SHAPES), 'echo']
