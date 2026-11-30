import { itemPath, itemsOf, kidPath, sectionPath, sectionsOf } from '@ai-ax/share'
import { cloned, codesOf, draftOf, dropped, failed, inserted, nextId, opened, renumbered, slotOf } from '@ai-ax/server-ui-compiler-plan-share'
import type { Code, Tree } from '@ai-ax/share'
import type { Op } from '@ai-ax/server-ui-share'
import type { Draft } from '@ai-ax/server-ui-compiler-plan-share'

const _placed = (draft: Draft, page: string, sid: string, { items = [], ...item }: any, pos: number): string => {
        const id = nextId(draft, 'e')
        draft[itemPath(page, sid, id)] = { ...item, id, pos }
        items.forEach((kid: any, at: number) => (draft[kidPath(page, sid, id, nextId(draft, 'e'))] = { ...kid, id: nextId(draft, 'e'), pos: at }))
        return id
}

export const section: Record<string, (op: Op, tree: Tree) => Code[]> = {
        'section.add': ({ page, after, section: given, items }, tree) => {
                const before = draftOf(tree, page)
                const draft = { ...before }
                const sid = opened(draft, page, slotOf(sectionsOf(draft, page), after, true), given)
                const ids = items.map((item: any, pos: number) => _placed(draft, page, sid, item, pos))
                return codesOf(before, draft, { id: sid, key: ids[0] ? `${sid}:${ids[0]}` : sid, section: sid, keys: ids.map((id: string) => `${sid}:${id}`) })
        },
        'section.copy': ({ page, id }, tree) => {
                const before = draftOf(tree, page)
                const draft = { ...before }
                const found = before[sectionPath(page, id)]
                if (!found) return failed(`not found: ${id}`)
                const sid = opened(draft, page, slotOf(sectionsOf(draft, page), id, true), found)
                itemsOf(before, page, id).forEach((item, pos) => cloned(draft, page, [id, item.id], sid, pos))
                return codesOf(before, draft, { id: sid, key: sid, section: sid })
        },
        'section.del': ({ page, id }, tree) => {
                const before = draftOf(tree, page)
                const draft = { ...before }
                const list = sectionsOf(before, page)
                const at = list.findIndex((found) => found.id === id)
                if (at < 0) return failed(`not found: ${id}`)
                dropped(draft, sectionPath(page, id))
                renumbered(draft, sectionsOf(draft, page), (sid) => sectionPath(page, sid))
                return codesOf(before, draft, { text: 'removed', key: '', section: list[at - 1]?.id ?? list[at + 1]?.id ?? '' })
        },
        'section.move': ({ page, id, before: next }, tree) => {
                const before = draftOf(tree, page)
                const draft = { ...before }
                const rest = sectionsOf(before, page).filter((found) => found.id !== id)
                if (!before[sectionPath(page, id)]) return failed(`not found: ${id}`)
                if (next !== id) renumbered(draft, inserted(rest, before[sectionPath(page, id)], slotOf(rest, next, false)), (sid) => sectionPath(page, sid))
                return codesOf(before, draft, { key: id, section: id })
        },
        'section.patch': ({ page, id, patch }, tree) => {
                const found = tree[sectionPath(page, id)]
                const kept = Object.fromEntries(Object.entries({ ...found, ...patch }).filter(([, value]) => value !== null))
                if (!found) return failed(`not found: ${id}`)
                return codesOf({ [sectionPath(page, id)]: found }, { [sectionPath(page, id)]: kept }, { ...kept, key: id, section: id })
        },
}
