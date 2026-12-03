import { pagePath, pagesOf } from '@ai-ax/share'
import { carried, codesOf, draftOf, failed, inserted, slotOf } from '@ai-ax/server-ui-compiler-plan-share'
import type { Code, Tree } from '@ai-ax/share'
import type { Op } from '@ai-ax/server-ui-share'

const _pages = (tree: Tree) => Object.fromEntries(pagesOf(tree).map((entry) => [pagePath(entry.id), entry]))

const _siblings = (tree: Tree, parent: string, skip = '') => pagesOf(tree).filter((entry) => (entry.parent ?? '') === parent && entry.id !== skip)

const _ranked = (list: any[]) => Object.fromEntries(list.map((entry, pos) => [pagePath(entry.id), { ...entry, pos }]))

export const page: Record<string, (op: Op, tree: Tree) => Code[]> = {
        'page.add': ({ page: name, parent, patch }, tree) => {
                const before = _pages(tree)
                const entry = { ...patch, id: name, name, pos: _siblings(tree, parent).length, ...(parent ? { parent } : {}) }
                const mother = parent ? { [pagePath(parent)]: { ...before[pagePath(parent)], open: true } } : {}
                if (before[pagePath(name)]) return failed(`exists: ${name}`)
                if (parent && !before[pagePath(parent)]) return failed(`not found: ${parent}`)
                return codesOf(before, { ...before, ...mother, [pagePath(name)]: entry }, entry)
        },
        'page.del': ({ page: name }, tree) => {
                const names = [name, ...pagesOf(tree).filter((entry) => entry.parent === name).map((entry) => entry.id)]
                const before = Object.assign({}, ...names.map((found) => draftOf(tree, found)))
                if (!tree[pagePath(name)]) return failed(`not found: ${name}`)
                return codesOf(before, {}, { text: 'deleted', pages: names })
        },
        'page.name': ({ page: name, name: next }, tree) => {
                const kids = pagesOf(tree).filter((entry) => entry.parent === name)
                const before = { ...draftOf(tree, name), ...draftOf(tree, next), ...Object.fromEntries(kids.map((entry) => [pagePath(entry.id), entry])) }
                const draft = { ...before }
                if (!tree[pagePath(name)]) return failed(`not found: ${name}`)
                if (tree[pagePath(next)]) return failed(`exists: ${next}`)
                carried(draft, pagePath(name), pagePath(next))
                draft[pagePath(next)] = { ...draft[pagePath(next)], id: next, name: next }
                kids.forEach((entry) => (draft[pagePath(entry.id)] = { ...entry, parent: next }))
                return codesOf(before, draft, { page: next })
        },
        'page.copy': ({ page: name, name: next }, tree) => {
                const found = tree[pagePath(name)]
                const source = draftOf(tree, name)
                const list = _siblings(tree, found?.parent ?? '')
                const { home, ...rest } = found ?? {}
                const entry = { ...rest, id: next, name: next }
                const copies = Object.fromEntries(Object.keys(source).map((key) => [`${pagePath(next)}${key.slice(pagePath(name).length)}`, source[key]]))
                if (!found) return failed(`not found: ${name}`)
                if (tree[pagePath(next)]) return failed(`exists: ${next}`)
                return codesOf(_pages(tree), { ..._pages(tree), ...copies, ..._ranked(inserted(list, entry, slotOf(list, name, true))) }, { page: next })
        },
        'page.move': ({ page: name, parent, before: next }, tree) => {
                const found = tree[pagePath(name)]
                const from = _siblings(tree, found?.parent ?? '', name)
                const to = _siblings(tree, parent, name)
                const { parent: old, ...rest } = found ?? {}
                if (!found) return failed(`not found: ${name}`)
                if (parent === name) return failed('cannot nest into itself')
                return codesOf(_pages(tree), { ..._pages(tree), ..._ranked(from), ..._ranked(inserted(to, { ...rest, ...(parent ? { parent } : {}) }, slotOf(to, next, false))) }, { page: name })
        },
        'page.patch': ({ page: name, patch }, tree) => {
                const found = tree[pagePath(name)]
                const kept = Object.fromEntries(Object.entries({ ...found, ...patch }).filter(([, value]) => value !== null))
                if (!found) return failed(`not found: ${name}`)
                return codesOf({ [pagePath(name)]: found }, { [pagePath(name)]: kept }, kept)
        },
}
