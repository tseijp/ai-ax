import { compress, flow, ins, itemPath, itemsOf, kidPath, kidsOf, pagePath, sectionPath, sectionsOf } from '@ai-ax/share'
import { OP, STYLE } from '@ai-ax/server-ui-share'
import type { Code, Placement, Tree } from '@ai-ax/share'

export type Draft = Record<string, any>

export const draftOf = (tree: Tree, page: string): Draft => Object.fromEntries(Object.keys(tree).filter((key) => key === pagePath(page) || key.startsWith(`${pagePath(page)}/`)).map((key) => [key, tree[key]]))

export const codesOf = (before: Draft, after: Draft, out: any): Code[] => {
        const dels = Object.keys(before).filter((key) => !(key in after)).map((key) => ins(OP.del, key))
        const sets = Object.keys(after).filter((key) => JSON.stringify(after[key]) !== JSON.stringify(before[key])).map((key) => ins(OP.set, [key, after[key]]))
        return [...dels, ...sets, ins(OP.say, out)]
}

export const failed = (text: string): Code[] => [ins(OP.fail, text)]

export const dropped = (draft: Draft, path: string) => void Object.keys(draft).filter((key) => key === path || key.startsWith(`${path}/`)).forEach((key) => delete draft[key])

export const carried = (draft: Draft, from: string, to: string) => {
        const found = Object.keys(draft).filter((key) => key === from || key.startsWith(`${from}/`)).map((key): [string, any] => [key, draft[key]])
        found.forEach(([key]) => delete draft[key])
        found.forEach(([key, value]) => (draft[`${to}${key.slice(from.length)}`] = value))
}

export const nextId = (draft: Draft, head: string): string => {
        const used = Object.values(draft).map((entry) => Number(new RegExp(`^${head}(\\d+)$`).exec(String(entry?.id ?? ''))?.[1] ?? 0))
        return `${head}${1 + Math.max(0, ...used)}`
}

export const renumbered = (draft: Draft, list: any[], pathOf: (id: string) => string) => void list.forEach((entry, pos) => (draft[pathOf(entry.id)] = { ...entry, pos }))

export const inserted = (list: any[], entry: any, at: number) => [...list.slice(0, at), entry, ...list.slice(at)]

export const settle = (draft: Draft, page: string, sid: string, places: Placement[]) =>
        void itemsOf(draft, page, sid).forEach((item, pos) => {
                const place = places.find((found) => found.id === item.id)
                draft[itemPath(page, sid, item.id)] = place ? { ...item, pos, start: place.start, span: place.span } : { ...item, pos }
        })

export const squeeze = (draft: Draft, page: string, sid: string) => {
        const list = itemsOf(draft, page, sid)
        const places = flow(list)
        const spans = compress(places.map((place) => place.span))
        if (!places.some((place) => place.row > 0)) return
        list.forEach(({ start, width, ...item }, pos) => (draft[itemPath(page, sid, item.id)] = { ...item, span: spans[pos], pos }))
}

export const unwrap = (draft: Draft, page: string, sid: string, gid: string): string => {
        const group = draft[itemPath(page, sid, gid)]
        const kids = kidsOf(draft, page, sid, gid)
        const given = Object.fromEntries(['width', 'span', 'start'].filter((name) => group?.[name] !== undefined).map((name) => [name, group[name]]))
        if (!group || group.kind !== 'group' || kids.length > 1) return ''
        dropped(draft, itemPath(page, sid, gid))
        if (!kids[0]) return ''
        draft[itemPath(page, sid, kids[0].id)] = { ...kids[0], pos: group.pos, ...given }
        return `${sid}:${kids[0].id}`
}

export const prune = (draft: Draft, page: string, sid: string) => {
        if (!draft[sectionPath(page, sid)] || itemsOf(draft, page, sid).length > 0) return
        dropped(draft, sectionPath(page, sid))
        renumbered(draft, sectionsOf(draft, page), (id) => sectionPath(page, id))
}

export const opened = (draft: Draft, page: string, at: number, given: object = {}): string => {
        const section = { style: STYLE, ...given, id: nextId(draft, 's'), kind: 'grid' }
        renumbered(draft, inserted(sectionsOf(draft, page), section, at), (id) => sectionPath(page, id))
        return section.id
}

export const slotOf = (list: any[], id: string, isAfter: boolean): number => {
        const found = list.findIndex((entry) => entry.id === id)
        if (!id || found < 0) return list.length
        return isAfter ? found + 1 : found
}

export const cloned = (draft: Draft, page: string, from: [sid: string, eid: string], to: string, pos: number): string => {
        const item = draft[itemPath(page, from[0], from[1])]
        const kids = kidsOf(draft, page, from[0], from[1])
        const id = nextId(draft, 'e')
        draft[itemPath(page, to, id)] = { ...item, id, pos }
        kids.forEach((kid) => (draft[kidPath(page, to, id, nextId(draft, 'e'))] = { ...kid, id: nextId(draft, 'e') }))
        return id
}

export const touched = (draft: Draft, page: string, at: number) => void (draft[pagePath(page)] && (draft[pagePath(page)] = { ...draft[pagePath(page)], at }))
