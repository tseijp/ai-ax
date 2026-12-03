import { itemPath, itemsOf, keyPath, kidPath, kidsOf, sectionPath, sectionsOf } from '@ai-ax/share'
import { cloned, codesOf, draftOf, dropped, failed, inserted, nextId, opened, prune, renumbered, slotOf, squeeze, unwrap } from '@ai-ax/server-ui-compiler-plan-share'
import { move } from '@ai-ax/server-ui-compiler-plan-item-move'
import type { Code, Tree } from '@ai-ax/share'
import type { Op } from '@ai-ax/server-ui-share'
import type { Draft } from '@ai-ax/server-ui-compiler-plan-share'

const _grouped = (draft: Draft, page: string, [sid, gid, kid]: string[], item: any) => {
        const kids = kidsOf(draft, page, sid, gid)
        const id = nextId(draft, 'e')
        renumbered(draft, inserted(kids, { ...item, id }, slotOf(kids, kid, true)), (found) => kidPath(page, sid, gid, found))
        return { id, key: `${sid}:${gid}:${id}`, section: sid }
}

const _appended = (draft: Draft, page: string, sid: string, item: any) => {
        const id = nextId(draft, 'e')
        draft[itemPath(page, sid, id)] = { ...item, id, pos: itemsOf(draft, page, sid).length }
        squeeze(draft, page, sid)
        return { id, key: `${sid}:${id}`, section: sid }
}

const _alone = (draft: Draft, page: string, after: string, item: any) => {
        const sid = opened(draft, page, slotOf(sectionsOf(draft, page), after, true))
        const id = nextId(draft, 'e')
        draft[itemPath(page, sid, id)] = { ...item, id, pos: 0 }
        return { id, key: `${sid}:${id}`, section: sid }
}

export const item: Record<string, (op: Op, tree: Tree) => Code[]> = {
        ...move,
        'item.add': ({ page, item: given, into, to, after }, tree) => {
                const before = draftOf(tree, page)
                const draft = { ...before }
                const parts = into.split(':')
                const isGroup = parts.length > 1 && before[itemPath(page, parts[0], parts[1])]?.kind === 'group'
                if (isGroup) return codesOf(before, draft, _grouped(draft, page, parts, given))
                if (to && before[sectionPath(page, to)]) return codesOf(before, draft, _appended(draft, page, to, given))
                return codesOf(before, draft, _alone(draft, page, after, given))
        },
        'item.copy': ({ page, id: key }, tree) => {
                const before = draftOf(tree, page)
                const draft = { ...before }
                const [sid, a, b] = key.split(':')
                const kid = b ? before[kidPath(page, sid, a, b)] : null
                if (!a || !before[keyPath(page, key)]) return failed(`not found: ${key}`)
                if (kid) return codesOf(before, draft, _grouped(draft, page, [sid, a, b], kid))
                const next = opened(draft, page, slotOf(sectionsOf(draft, page), sid, true))
                const id = cloned(draft, page, [sid, a], next, 0)
                return codesOf(before, draft, { id, key: `${next}:${id}`, section: next })
        },
        'item.del': ({ page, id: key }, tree) => {
                const before = draftOf(tree, page)
                const draft = { ...before }
                const [sid, a, b] = key.split(':')
                if (!a || !before[keyPath(page, key)]) return failed(`not found: ${key}`)
                dropped(draft, keyPath(page, key))
                if (b) renumbered(draft, kidsOf(draft, page, sid, a), (found) => kidPath(page, sid, a, found))
                if (b) unwrap(draft, page, sid, a)
                if (!b) renumbered(draft, itemsOf(draft, page, sid), (found) => itemPath(page, sid, found))
                prune(draft, page, sid)
                return codesOf(before, draft, { text: 'removed', key: '', section: draft[sectionPath(page, sid)] ? sid : '', item: before[keyPath(page, key)] })
        },
        'item.patch': ({ page, id: key, patch }, tree) => {
                const found = tree[keyPath(page, key)]
                const kept = Object.fromEntries(Object.entries({ ...found, ...patch }).filter(([, value]) => value !== null))
                if (!found) return failed(`not found: ${key}`)
                return codesOf({ [keyPath(page, key)]: found }, { [keyPath(page, key)]: kept }, { ...kept, key, section: key.split(':')[0] })
        },
}
