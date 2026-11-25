import { TRASH, acc, into, label, reg } from '@ai-ax/share'
import { DEPTH } from '@ai-ax/server-ui-drive-share'
import { V, fail, jump, op, say, unless, when } from '@ai-ax/server-ui-drive-compiler-plan-share'
import type { Item } from '@ai-ax/share'

const _kept = (back: object): Item[] => [op('push', V.into, back, DEPTH), when([V.isFresh, '=', true], 'old'), op('set', 'redo', []), label('old')]

const _moved = (from: any, dest: any): Item[] => [
        op('dirs', dest),
        op('taken', dest),
        unless('clear'),
        fail('occupied: ', dest),
        label('clear'),
        op('move', from, dest),
        when([acc(), '=', 0], 'moved'),
        fail('missing: ', from),
        label('moved'),
        op('shift', from, dest),
        ..._kept({ type: 'relocate', id: dest, to: from }),
]

const _found: Item[] = [into(op('find', V.id), 1), unless('missing')]

const _missing: Item[] = [jump('end'), label('missing'), say({ text: 'not found', id: V.id }), label('end')]

const _replay = (from: string, dest: string): Item[] => [op('pop', from), unless('none'), say({ replay: acc(), into: dest }), jump('end'), label('none'), say({ text: `nothing to ${from}` }), label('end')]

export const file: Record<string, Item[]> = {
        sync: [into(op('list', ''), 1), op('mirror', reg('1'), true), op('usage', reg('1'))],
        mirror: [when([V.path, '!=', ''], 'end'), op('head', V.path), op('mirror', acc(), false), label('end')],
        create: [
                into(op('free', V.base, V.parent), 1),
                op('dirs', reg('1')),
                op('taken', reg('1')),
                unless('clear'),
                fail('occupied: ', reg('1')),
                label('clear'),
                when([V.isFolder, '=', true], 'file'),
                op('put', [reg('1'), '/'], '', { kind: V.kind }),
                jump('made'),
                label('file'),
                op('put', reg('1'), '', { kind: V.kind, site: V.site }),
                label('made'),
                into(op('mirror', acc(), false), 2),
                ..._kept({ type: 'remove', id: reg('1') }),
                say(reg('2')),
        ],
        move: [
                ..._found,
                when([reg('1.trashed'), '!=', true], 'missing'),
                when([reg('1.parent'), '!=', V.dir], 'already'),
                when([V.isInside, '=', false], 'itself'),
                into(op('free', reg('1.name'), V.dir), 2),
                ..._moved(V.id, reg('2')),
                say({ text: 'moved', id: reg('2'), name: reg('1.name'), dir: V.dir }),
                jump('end'),
                label('already'),
                say({ text: 'already there', id: V.id, dir: V.dir }),
                jump('end'),
                label('itself'),
                say({ text: 'cannot move into itself', id: V.id }),
                ..._missing,
        ],
        rename: [
                ..._found,
                when([V.name, '!=', ''], 'same'),
                when([V.name, '!=', reg('1.name')], 'same'),
                into(op('free', V.name, V.dir), 2),
                ..._moved(V.id, reg('2')),
                say({ text: 'renamed', id: reg('2') }),
                jump('end'),
                label('same'),
                say({ text: 'renamed', id: V.id }),
                ..._missing,
        ],
        remove: [
                ..._found,
                when([reg('1.trashed'), '=', true], 'trash'),
                op('drop', V.id),
                op('purge', V.id),
                say({ text: 'deleted', id: V.id, name: reg('1.name') }),
                jump('end'),
                label('trash'),
                into(op('free', reg('1.name'), [TRASH, '/', reg('1.parent')]), 2),
                ..._moved(V.id, reg('2')),
                say({ text: 'trashed', id: reg('2'), name: reg('1.name') }),
                ..._missing,
        ],
        restore: [
                ..._found,
                when([reg('1.trashed'), '=', true], 'missing'),
                into(op('free', reg('1.name'), reg('1.parent')), 2),
                ..._moved(V.id, reg('2')),
                say({ text: 'restored', id: reg('2'), name: reg('1.name') }),
                ..._missing,
        ],
        relocate: [..._found, ..._moved(V.id, V.to), say({ text: 'moved', id: V.to }), ..._missing],
        empty: [op('drop', TRASH), op('purge', TRASH), say({ text: 'emptied', count: acc() })],
        pin: [..._found, into(op('pin', V.id), 2), ..._kept({ type: 'pin', id: V.id }), say({ text: 'pinned', id: V.id, isPinned: reg('2') }), ..._missing],
        undo: _replay('undo', 'redo'),
        redo: _replay('redo', 'undo'),
}
