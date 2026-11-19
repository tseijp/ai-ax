import type { Model } from './model'
import type { ElementEntry, SectionEntry } from '../../types'
export const createSections = (m: Model, deps: { visibleSlot: (ids: string[]) => number }) => {
        const { visibleSlot } = deps
        const { ai, section, sections, sectionPath, elements, elemPath, element, groupItems, itemPath, copyRich, grabRich, putRich, richInit, dropSubtree, touch, uid } = m
        const addSection = (partial: object): SectionEntry => {
                const list = sections()
                const at = list.findIndex((s) => s.id === ai.active)
                const pos = at < 0 ? visibleSlot(list.map((s) => s.id)) : at + 1
                const e: SectionEntry = { id: uid('s'), pos, kind: 'text', style: 'スタイル 1', ...partial }
                ai.tx(() => {
                        list.slice(pos).forEach((s) => (ai[sectionPath(s.id)] = { ...s, pos: s.pos + 1 }))
                        ai[sectionPath(e.id)] = e
                        ai.active = e.id
                        ai.selected = e.id
                        touch()
                })
                return e
        }
        const unwrapGroup = (sid: string, gid: string, pid = ai.page) => {
                const g = element(sid, gid, pid)
                if (!g || g.kind !== 'group') return
                const kids = groupItems(sid, gid, pid)
                if (kids.length > 1) return
                const lone = kids[0]
                const sub = lone ? grabRich(itemPath(sid, gid, lone.id, pid)) : []
                dropSubtree(elemPath(sid, gid, pid))
                if (!lone) return
                const promoted: any = { ...lone, pos: g.pos, col: g.col ?? 0 }
                if (g.width !== undefined) promoted.width = g.width
                if (g.span !== undefined) promoted.span = g.span
                if (g.start !== undefined) promoted.start = g.start
                ai[elemPath(sid, lone.id, pid)] = promoted
                putRich(elemPath(sid, lone.id, pid), sub)
                if (ai.selected === `${sid}:${gid}` || ai.selected.startsWith(`${sid}:${gid}:`)) ai.selected = `${sid}:${lone.id}`
        }
        const addGroupItem = (item: any): ElementEntry | undefined => {
                const [sid, a, b] = ai.selected.split(':')
                if (!a) return
                const g = element(sid, a)
                if (!g || g.kind !== 'group') return
                const kids = groupItems(sid, a)
                const found = b ? kids.findIndex((q) => q.id === b) : -1
                const at = found < 0 ? kids.length : found + 1
                const { text, rich, ...rest } = item
                const out = { id: uid('e'), pos: at, ...(item.kind === 'text' ? rest : item) } as ElementEntry
                ai.tx(() => {
                        const seq = [...kids.slice(0, at), out, ...kids.slice(at)]
                        seq.forEach((q, i) => (ai[itemPath(sid, a, q.id)] = { ...q, pos: i }))
                        if (item.kind === 'text') richInit(itemPath(sid, a, out.id), text ?? '', rich)
                        ai.selected = `${sid}:${a}:${out.id}`
                        touch()
                })
                return { ...out, key: `${sid}:${a}:${out.id}` } as ElementEntry
        }
        const addItemSection = (item: any, sec: any = {}): ElementEntry => {
                const grouped = sec.id ? undefined : addGroupItem(item)
                if (grouped) return grouped
                let out: ElementEntry
                let key = ''
                ai.tx(() => {
                        const s = addSection({ kind: 'grid', cols: 1, ...sec })
                        const { text, ...rest } = item
                        out = { id: uid('e'), pos: 0, col: 0, ...(item.kind === 'text' ? rest : item) } as ElementEntry
                        ai[elemPath(s.id, out.id)] = out
                        if (item.kind === 'text') richInit(elemPath(s.id, out.id), text ?? '')
                        ai.selected = `${s.id}:${out.id}`
                        key = `${s.id}:${out.id}`
                })
                return { ...out!, key } as ElementEntry
        }
        const patchSection = (id: string | undefined, fn: (s: SectionEntry) => Partial<SectionEntry>, done: (s: SectionEntry) => string): string => {
                const sidOf = id ?? ai.active
                const s = section(sidOf)
                if (!s) return `not found: ${sidOf}`
                if (id) m.focus(id)
                ai.tx(() => ((ai[sectionPath(sidOf)] = { ...s, ...fn(s) }), (ai.menu = ''), touch()))
                return done(s)
        }
        const copySection = ({ id }: { id?: string } = {}): SectionEntry | string => {
                const from = id ?? ai.active
                const s = section(from)
                if (!s) return `not found: ${from}`
                const e: SectionEntry = { ...s, id: uid('s'), pos: s.pos + 1 }
                ai.tx(() => {
                        sections()
                                .filter((q) => q.pos > s.pos)
                                .forEach((q) => (ai[sectionPath(q.id)] = { ...q, pos: q.pos + 1 }))
                        ai[sectionPath(e.id)] = e
                        copyRich(sectionPath(from), sectionPath(e.id))
                        elements(from).forEach((el) => {
                                const nextId = uid('e')
                                ai[elemPath(e.id, nextId)] = { ...el, id: nextId }
                                copyRich(elemPath(from, el.id), elemPath(e.id, nextId))
                                if (el.kind !== 'group') return
                                groupItems(from, el.id).forEach((kid) => {
                                        const cid = uid('e')
                                        ai[itemPath(e.id, nextId, cid)] = { ...kid, id: cid }
                                        copyRich(itemPath(from, el.id, kid.id), itemPath(e.id, nextId, cid))
                                })
                        })
                        ai.active = e.id
                        touch()
                })
                return e
        }
        const removeSection = ({ id }: { id?: string } = {}): string => {
                const from = id ?? ai.active
                const s = section(from)
                if (!s) return `not found: ${from}`
                const list = sections()
                const at = list.findIndex((q) => q.id === from)
                const near = list[at - 1]?.id ?? list[at + 1]?.id ?? ''
                ai.tx(() => {
                        dropSubtree(sectionPath(from))
                        sections().forEach((q, i) => (ai[sectionPath(q.id)] = { ...q, pos: i }))
                        if (ai.active === from) ai.active = near
                        if (ai.selected === from || ai.selected.startsWith(`${from}:`)) ai.selected = ''
                        if (ai.menu === from) ai.menu = ''
                        touch()
                })
                return `removed ${from}`
        }
        const dropEmpty = (sidOf: string, dsid: string) => sidOf !== dsid && section(sidOf)?.kind === 'grid' && elements(sidOf).length === 0 && removeSection({ id: sidOf })
        const moveSection = ({ id, before }: { id: string; before?: string }): string => {
                const s = section(id)
                if (!s) return `not found: ${id}`
                if (before === id) return `moved section ${id} to ${s.pos}`
                const rest = sections().filter((q) => q.id !== id)
                const at = before ? rest.findIndex((q) => q.id === before) : rest.length
                const pos = at < 0 ? rest.length : at
                ai.tx(() => (rest.forEach((q, i) => (ai[sectionPath(q.id)] = { ...q, pos: i < pos ? i : i + 1 })), (ai[sectionPath(id)] = { ...s, pos }), touch()))
                return `moved section ${id} to ${pos}`
        }
        return { addSection, unwrapGroup, addGroupItem, addItemSection, patchSection, copySection, removeSection, dropEmpty, moveSection }
}
export type Sections = ReturnType<typeof createSections>
