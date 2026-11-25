import { acc, into, label, reg } from '@ai-ax/share'
import { V, jump, op, say, unless, when } from '@ai-ax/server-ui-drive-compiler-plan-share'
import type { Item } from '@ai-ax/share'

const _META = { kind: reg('3.kind'), site: reg('3.site'), type: V.mime }

const _invalid: Item[] = [jump('end'), label('invalid'), say({ error: 'invalid_path', path: V.given }), jump('end'), label('missing'), say({ error: 'not_found', path: V.path }), label('end')]

export const text: Record<string, Item[]> = {
        read: [
                when([V.path, '!=', ''], 'invalid'),
                into(op('text', V.path), 1),
                unless('missing'),
                when([reg('1.isBinary'), '=', false], 'binary'),
                into(op('show', reg('1.text'), V.max, V.raw), 2),
                say({ path: V.path, size: reg('1.size'), etag: reg('1.etag'), truncated: reg('2.truncated'), content: reg('2.content') }),
                jump('end'),
                label('binary'),
                say({ error: 'binary_file', path: V.path, size: reg('1.size') }),
                ..._invalid,
        ],
        write: [
                when([V.path, '!=', ''], 'invalid'),
                when([V.size, '<=', V.max], 'large'),
                into(op('head', V.path), 3),
                when([V.etag, '!=', ''], 'save'),
                when([reg('3'), '!=', null], 'save'),
                when([reg('3.etag'), '!=', V.etag], 'save'),
                say({ error: 'etag_mismatch', etag: reg('3.etag') }),
                jump('end'),
                label('save'),
                into(op('put', V.path, V.content, _META), 4),
                op('mirror', acc(), false),
                when([reg('3'), '=', null], 'old'),
                say({ path: V.path, etag: reg('4.etag'), size: reg('4.size'), created: true }),
                jump('end'),
                label('old'),
                say({ path: V.path, etag: reg('4.etag'), size: reg('4.size'), created: false }),
                jump('end'),
                label('large'),
                say({ error: 'too_large', limit: V.max }),
                ..._invalid,
        ],
        edit: [
                when([V.path, '!=', ''], 'invalid'),
                when([V.old_string, '!=', ''], 'invalid'),
                into(op('text', V.path), 1),
                unless('missing'),
                into(op('splice', reg('1.text'), V.old_string, V.new_string), 2),
                when([reg('2.count'), '>', 0], 'none'),
                when([reg('2.count'), '=', 1], 'many'),
                into(op('head', V.path), 3),
                into(op('put', V.path, reg('2.text'), _META), 4),
                op('mirror', acc(), false),
                say({ path: V.path, etag: reg('4.etag'), size: reg('4.size'), diff: reg('2.diff') }),
                jump('end'),
                label('none'),
                say({ error: 'string_not_found', path: V.path }),
                jump('end'),
                label('many'),
                say({ error: 'multiple_matches', count: reg('2.count') }),
                ..._invalid,
        ],
        glob: [op('scan', V.source, V.hits), say({ pattern: V.pattern, count: acc('count'), files: acc('files') })],
        grep: [op('grep', V.pattern, V.source, V.hits, V.budget), unless('bad'), say({ pattern: V.pattern, count: acc('count'), matches: acc('matches') }), jump('end'), label('bad'), say({ error: 'invalid_regex', pattern: V.pattern }), label('end')],
}
