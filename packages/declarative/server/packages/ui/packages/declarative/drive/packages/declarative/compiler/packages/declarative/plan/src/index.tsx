import { HIDDEN, TRASH, ins } from '@ai-ax/share'
import { CHECKED, DEPTH, FILES, MINTED, OP, pathname } from '@ai-ax/server-ui-drive-share'
import { find, freeName, missing, moved, repinned, under } from '@ai-ax/server-ui-drive-compiler-plan-name'
import type { Code } from '@ai-ax/share'
import type { Entry, Op, Stat } from '@ai-ax/server-ui-drive-share'

interface Done {
        codes: Code[]
        back: Op | null
        text?: string
}

const _key = (id: string) => `${FILES}${id}`

const _none = (text: string): Done => ({ codes: [], back: null, text })

const _dirs = (stat: Stat, id: string): Code[] => (id.startsWith(`${TRASH}/`) ? [] : missing(stat, id).flatMap((dir) => [ins(OP.put, [`${dir}/`, '', { kind: 'folder' }]), ins(OP.mirror)]))

const _purge = (gone: Entry[]): Code[] => [...gone.filter((entry) => entry.site).map((entry) => ins(OP.drop, `${HIDDEN}/${entry.site}`)), ...gone.map((entry) => ins(OP.del, _key(entry.id)))]

const _moved = (stat: Stat, id: string, to: string, text: string): Done => {
        const shift = under(stat, id).flatMap((entry) => [ins(OP.del, _key(entry.id)), ins(OP.set, [_key(moved(entry, id, to).id), moved(entry, id, to)])])
        return { codes: [..._dirs(stat, to), ins(OP.move, [id, to], CHECKED), ...shift, ins(OP.set, ['pins', repinned(stat, id, to)])], back: { type: 'relocate', id: to, to: id }, text }
}

const _PLANS: Record<string, (op: Op, stat: Stat) => Done> = {
        sync: () => ({ codes: [ins(OP.list, ''), ins(OP.mirror, null, 1), ins(OP.usage)], back: null }),
        mirror: ({ path }) => ({ codes: path === '' ? [] : [ins(OP.head, path), ins(OP.mirror)], back: null }),
        create: ({ kind, name, parent, blank, sites }, stat) => {
                const id = pathname(freeName(stat, name || blank || kind, parent), parent)
                const flags = CHECKED | (sites.includes(kind) ? MINTED : 0)
                return { codes: [..._dirs(stat, id), ins(OP.put, [kind === 'folder' ? `${id}/` : id, '', { kind }], flags), ins(OP.mirror)], back: { type: 'remove', id } }
        },
        move: ({ id, dir }, stat) => {
                const found = find(stat, id)
                if (!found || found.trashed) return _none(`not found: ${id}`)
                if (found.parent === dir) return _none(`already in ${dir || 'root'}`)
                if (dir === id || dir.startsWith(`${id}/`)) return _none(`cannot move ${found.name} into itself`)
                return _moved(stat, id, pathname(freeName(stat, found.name, dir), dir), `moved ${found.name} to ${dir || 'root'}`)
        },
        rename: ({ id, name }, stat) => {
                const found = find(stat, id)
                if (!found) return _none(`not found: ${id}`)
                if (name === '' || name === found.name) return _none(`renamed to ${found.name}`)
                const fresh = freeName(stat, name, found.parent, !!found.trashed)
                return _moved(stat, id, id.slice(0, id.length - found.name.length) + fresh, `renamed to ${fresh}`)
        },
        remove: ({ id }, stat) => {
                const found = find(stat, id)
                if (!found) return _none(`not found: ${id}`)
                if (found.trashed) return { codes: [ins(OP.drop, id), ..._purge(under(stat, id)), ins(OP.set, ['pins', repinned(stat, id, null)])], back: null, text: `deleted ${found.name}` }
                return _moved(stat, id, `${TRASH}/${pathname(freeName(stat, found.name, found.parent, true), found.parent)}`, `trashed ${found.name}`)
        },
        restore: ({ id }, stat) => {
                const found = find(stat, id)
                if (!found?.trashed) return _none(`not trashed: ${id}`)
                return _moved(stat, id, pathname(freeName(stat, found.name, found.parent), found.parent), `restored ${found.name}`)
        },
        relocate: ({ id, to }, stat) => (find(stat, id) ? _moved(stat, id, to, `moved ${id} to ${to}`) : _none(`not found: ${id}`)),
        empty: (_, stat) => {
                const gone = stat.entries.filter((entry) => entry.trashed)
                return { codes: [ins(OP.drop, TRASH), ..._purge(gone)], back: null, text: `emptied ${gone.length} items` }
        },
        pin: ({ id }, stat) => {
                const isPinned = stat.pins.includes(id)
                if (!find(stat, id)) return _none(`not found: ${id}`)
                return { codes: [ins(OP.set, ['pins', isPinned ? stat.pins.filter((pin) => pin !== id) : [...stat.pins, id]])], back: { type: 'pin', id }, text: `${id} pinned: ${!isPinned}` }
        },
}

const _replay = (from: 'undo' | 'redo', to: 'undo' | 'redo', stat: Stat): Code[] => {
        const last = stat[from][stat[from].length - 1]
        if (!last) return [ins(OP.say, `nothing to ${from}`)]
        const done = _PLANS[last.type](last, stat)
        return [...done.codes, ins(OP.set, [from, stat[from].slice(0, -1)]), ins(OP.set, [to, done.back ? [...stat[to], done.back] : stat[to]]), ins(OP.say, done.codes.length ? `${from} done` : (done.text ?? null))]
}

export const plan = (op: Op, stat: Stat): Code[] => {
        if (op.type === 'undo') return _replay('undo', 'redo', stat)
        if (op.type === 'redo') return _replay('redo', 'undo', stat)
        const done = _PLANS[op.type](op, stat)
        const kept = done.back ? [ins(OP.set, ['undo', [...stat.undo, done.back].slice(-DEPTH)]), ins(OP.set, ['redo', []])] : []
        return [...done.codes, ...kept, ins(OP.say, done.text ?? null)]
}
