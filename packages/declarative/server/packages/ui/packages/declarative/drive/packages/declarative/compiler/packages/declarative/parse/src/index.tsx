import { DIR, NAME, PATH, TEXT, WORD, WORDS } from '@ai-ax/server-ui-drive-compiler-parse-check'
import type { Op } from '@ai-ax/server-ui-drive-share'
import type { Field } from '@ai-ax/server-ui-drive-compiler-parse-check'

const _SHAPES: Record<string, Record<string, Field>> = {
        sync: {},
        mirror: { path: DIR },
        create: { kind: WORD, name: NAME, parent: DIR, blank: TEXT, sites: WORDS },
        move: { id: PATH, dir: DIR },
        rename: { id: PATH, name: NAME },
        remove: { id: PATH },
        restore: { id: PATH },
        relocate: { id: PATH, to: PATH },
        empty: {},
        pin: { id: PATH },
        undo: {},
        redo: {},
}

export const parse = (op: Op): Op => {
        const shape = _SHAPES[op.type]
        if (!shape) throw new Error(`unknown op: ${op.type}`)
        const fixed = Object.keys(shape).map((key): [string, any] => [key, shape[key][0](op[key])])
        const bad = fixed.find(([key, value]) => !shape[key][1](value))
        if (bad) throw new Error(`invalid ${op.type}.${bad[0]}`)
        return { type: op.type, ...Object.fromEntries(fixed) }
}

export const types = Object.keys(_SHAPES)
