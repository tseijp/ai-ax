import { MAX_HITS, MAX_READ, MAX_SCAN, MAX_WRITE, parentOf } from '@ai-ax/server-ui-drive-share'
import { DIR, FILE, FLAG, FRESH, NAME, PATH, SIZE, STACK, TEXT, WORD, WORDS, mimeOf, sourceOf } from '@ai-ax/server-ui-drive-compiler-parse-check'
import type { Op } from '@ai-ax/server-ui-drive-share'
import type { Field } from '@ai-ax/server-ui-drive-compiler-parse-check'

const _COMMON: Record<string, Field> = { seed: TEXT, into: STACK, isFresh: FRESH }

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
        read: { path: FILE, raw: FLAG, max: SIZE(MAX_READ) },
        write: { path: FILE, content: TEXT, etag: TEXT, max: SIZE(MAX_WRITE) },
        edit: { path: FILE, old_string: TEXT, new_string: TEXT },
        glob: { pattern: TEXT, hits: SIZE(MAX_HITS) },
        grep: { pattern: TEXT, glob: TEXT, hits: SIZE(MAX_HITS), budget: SIZE(MAX_SCAN) },
}

const _DERIVES: Record<string, (vars: Op, op: Op) => object> = {
        create: ({ kind, name, blank, sites, seed }) => ({ base: name || blank || kind, isFolder: kind === 'folder', site: sites.includes(kind) ? seed : '' }),
        move: ({ id, dir }) => ({ isInside: dir === id || dir.startsWith(`${id}/`) }),
        rename: ({ id }) => ({ dir: parentOf(id) }),
        read: (_, op) => ({ given: TEXT[0](op.path) }),
        write: ({ path, max }, op) => ({ given: TEXT[0](op.path), mime: mimeOf(path), size: typeof op.content === 'string' ? op.content.length : max + 1 }),
        edit: ({ path }, op) => ({ given: TEXT[0](op.path), mime: mimeOf(path) }),
        glob: ({ pattern }) => ({ source: sourceOf(pattern) }),
        grep: ({ glob }) => ({ source: sourceOf(glob) }),
}

export const parse = (op: Op): Op => {
        if (!Object.hasOwn(_SHAPES, op.type)) throw new Error(`unknown op: ${op.type}`)
        const shape = { ..._SHAPES[op.type], ..._COMMON }
        const fixed = Object.keys(shape).map((key): [string, any] => [key, shape[key][0](op[key])])
        const bad = fixed.find(([key, value]) => !shape[key][1](value))
        const vars: Op = { type: op.type, ...Object.fromEntries(fixed) }
        if (bad) throw new Error(`invalid ${op.type}.${bad[0]}`)
        return { ...vars, ..._DERIVES[op.type]?.(vars, op) }
}

export const types = Object.keys(_SHAPES)
