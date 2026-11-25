import { TRASH } from '@ai-ax/share'
import { emit } from '@ai-ax/client-ui-share'
import { AREA, FILES, entriesOf, isFolder, localOf } from '@ai-ax/client-ui-drive-share'
import { closed, goto, named } from '@ai-ax/client-ui-drive-compiler-plan-share'
import type { Code } from '@ai-ax/share'
import type { Entry, Event } from '@ai-ax/client-ui-drive-share'
import type { Snap } from '@ai-ax/client-ui-drive-compiler-plan-share'

const _saved = (snap: Snap, id: string): Entry[] => {
        const found: Entry | undefined = snap[`${FILES}${id}`]
        if (found && !isFolder(found)) return [found]
        if (id !== '' && !found) return []
        return entriesOf(snap).filter((entry) => (id === '' || entry.id.startsWith(`${id}/`)) && !isFolder(entry) && !entry.trashed)
}

export const file: Record<string, (event: Event, snap: Snap) => Code[]> = {
        drop: ({ from, id }, snap) => {
                const { calls } = localOf(snap)
                if (from.startsWith(`${TRASH}/`)) return []
                return id === TRASH ? named(calls.remove, { id: from }) : named(calls.move, { id: from, dir: id })
        },
        create: ({ kind, name, parent, then }, snap) => (typeof name === 'string' ? [...closed(snap), ...named(localOf(snap).calls.create, { kind, name, parent: parent ?? '' }, then ? [AREA, then] : null)] : closed(snap)),
        rename: ({ id, name }, snap) => (typeof name === 'string' && name !== '' ? [...closed(snap), ...named(localOf(snap).calls.rename, { id, name })] : closed(snap)),
        upload: ({ dir, isFolder: isTree, isEnter }, snap) => [...closed(snap), emit('pick', { dir: dir ?? '', isTree: !!isTree, isEnter: !!isEnter })],
        uploaded: ({ dir, top, isEnter }, snap) => [...named(localOf(snap).calls.sync, {}), ...(isEnter ? goto(snap, { folder: top || dir }) : [])],
        download: ({ id }, snap) => [...closed(snap), emit('save', _saved(snap, id).map((entry) => [entry.id, entry.name]))],
        visit: ({ url }) => [emit('visit', url)],
        alert: ({ text }) => [emit('alert', text)],
        undo: (_, snap) => named(localOf(snap).calls.undo, {}),
        redo: (_, snap) => named(localOf(snap).calls.redo, {}),
}
