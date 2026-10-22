import * as Y from 'yjs'
import { build } from './utils/rich/frag'
import { compress, flow } from './utils/layout'
import type { Placement } from './utils/layout'
import type { ElementEntry, PageEntry, SectionEntry } from './types'
export const uid = (head: string) => head + crypto.randomUUID().slice(0, 6)
export const createModel = (ai: any) => {
        const pagePath = (id: string) => `pages/${id}`
        const page = (id: string): PageEntry | undefined => ai[pagePath(id)]
        const pages = (): PageEntry[] => ai.rows('pages/')
        const sectionPath = (sid: string, pid = ai.page) => `pages/${pid}/sections/${sid}`
        const section = (sid: string, pid = ai.page): SectionEntry | undefined => ai[sectionPath(sid, pid)]
        const sections = (pid = ai.page): SectionEntry[] => ai.rows(`pages/${pid}/sections/`)
        const elemPath = (sid: string, eid: string, pid = ai.page) => `${sectionPath(sid, pid)}/grid/${eid}`
        const element = (sid: string, eid: string, pid = ai.page): ElementEntry | undefined => ai[elemPath(sid, eid, pid)]
        const elements = (sid: string, pid = ai.page): ElementEntry[] => ai.rows(`${sectionPath(sid, pid)}/grid/`)
        const itemPath = (sid: string, gid: string, eid: string, pid = ai.page) => `${elemPath(sid, gid, pid)}/items/${eid}`
        const groupItems = (sid: string, gid: string, pid = ai.page): ElementEntry[] => ai.rows(`${elemPath(sid, gid, pid)}/items/`)
        const items = (pid = ai.page): ElementEntry[] => sections(pid).flatMap((s) => elements(s.id, pid).flatMap((el) => (el.kind === 'group' ? [el, ...groupItems(s.id, el.id, pid).map((kid) => ({ ...kid, key: `${s.id}:${el.id}:${kid.id}` }))] : [{ ...el, key: `${s.id}:${el.id}` }])))
        const keyOf = (pid: string, eid: string): string | undefined => items(pid).find((el) => el.id === eid)?.key
        const keyPath = (key: string, pid = ai.page): string => {
                const [sid, a, b] = key.split(':')
                if (b) return itemPath(sid, a, b, pid)
                if (a) return elemPath(sid, a, pid)
                return sectionPath(sid, pid)
        }
        const richPath = (path: string) => `${path}/rich`
        const rich = (path: string): Y.XmlFragment | undefined => ai[richPath(path)]
        const richEnsure = (path: string): Y.XmlFragment => {
                const got = ai[richPath(path)]
                if (got instanceof Y.XmlFragment) return got
                const frag = build()
                ai[richPath(path)] = frag
                return frag
        }
        const richInit = (path: string, text = '', attrs: Record<string, any> = {}) => (ai[richPath(path)] = build(text, attrs))
        const grabRich = (path: string): [string, Y.XmlFragment][] => {
                const out: [string, Y.XmlFragment][] = []
                ai.data().forEach((v: any, k: string) => k.startsWith(`${path}/`) && k.endsWith('/rich') && v instanceof Y.XmlFragment && out.push([k.slice(path.length), v.clone()]))
                return out
        }
        const putRich = (path: string, subs: [string, Y.XmlFragment][]) => subs.forEach(([rel, frag]) => (ai[path + rel] = frag))
        const copyRich = (from: string, to: string) => {
                const frag = ai[richPath(from)]
                if (frag instanceof Y.XmlFragment) ai[richPath(to)] = frag.clone()
        }
        const dup = (v: any) => (v instanceof Y.AbstractType ? v.clone() : v)
        const dropSubtree = (path: string) => {
                delete ai[path]
                ai.wipe(`${path}/`)
        }
        const focus = (key: string) => {
                if (ai.side !== 'server') return
                ai.tx(() => {
                        ai.selected = key
                        ai.active = key.split(':')[0]
                })
        }
        const target = (id?: string): { path: string; value: any } | null => {
                const key = id ?? ai.selected
                if (!key) return null
                const path = keyPath(key)
                const value = ai[path]
                if (!value) return null
                if (id) focus(id)
                return { path, value }
        }
        const taken = (id?: string) => !!id && !!section(id)
        const miss = (id?: string) => (id ? `not found: ${id}` : 'nothing selected')
        const settle = (sid: string, places: Placement[]) =>
                elements(sid).forEach((q, i) => {
                        const p = places.find((w) => w.id === q.id)
                        ai[elemPath(sid, q.id)] = p ? { ...q, pos: i, start: p.start, span: p.span } : { ...q, pos: i }
                })
        const squeeze = (sid: string) => {
                const list = elements(sid)
                const places = flow(list)
                if (!places.some((p) => p.row > 0)) return
                const spans = compress(places.map((p) => p.span))
                list.forEach((q, i) => {
                        const v: any = { ...q, span: spans[i], pos: i }
                        delete v.start
                        delete v.width
                        ai[elemPath(sid, q.id)] = v
                })
        }
        const touch = (pid = ai.page) => {
                const p = page(pid)
                if (p) ai[pagePath(pid)] = { ...p, at: Date.now() }
        }
        return { ai, uid, pagePath, page, pages, sectionPath, section, sections, elemPath, element, elements, itemPath, groupItems, items, keyOf, keyPath, richPath, rich, richEnsure, richInit, grabRich, putRich, copyRich, dup, dropSubtree, focus, target, taken, miss, settle, squeeze, touch }
}
export type Model = ReturnType<typeof createModel>
