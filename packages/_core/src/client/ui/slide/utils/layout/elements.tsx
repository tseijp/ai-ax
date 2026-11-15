import type { Model } from './model'
import type { Sections } from './sections'
import type { Placement } from './utils/grid'
export const createElements = (m: Model, s: Sections, deps: { flow: (els: any[]) => Placement[] }) => {
        const { flow } = deps
        const { ai, section, elements, elemPath, groupItems, itemPath, copyRich, grabRich, putRich, dropSubtree, settle, touch, uid } = m
        const copyElement = ({ id }: { id?: string } = {}): object | string => {
                const [sid, a, b] = (id ?? ai.selected).split(':')
                if (!a) return s.copySection({ id: sid })
                if (b) {
                        const el = ai[itemPath(sid, a, b)]
                        if (!el) return `not found: ${sid}:${a}:${b}`
                        const e = { ...el, id: uid('e'), pos: el.pos + 1 }
                        ai.tx(() => {
                                groupItems(sid, a)
                                        .filter((q) => q.pos > el.pos)
                                        .forEach((q) => (ai[itemPath(sid, a, q.id)] = { ...q, pos: q.pos + 1 }))
                                ai[itemPath(sid, a, e.id)] = e
                                copyRich(itemPath(sid, a, b), itemPath(sid, a, e.id))
                                ai.selected = `${sid}:${a}:${e.id}`
                                touch()
                        })
                        return { ...e, key: `${sid}:${a}:${e.id}` }
                }
                const el = ai[elemPath(sid, a)]
                if (!el) return `not found: ${sid}:${a}`
                let out: any
                ai.tx(() => {
                        const ns = s.addSection({ kind: 'grid', cols: 1 })
                        const e = { ...el, id: uid('e'), pos: 0, col: 0 }
                        ai[elemPath(ns.id, e.id)] = e
                        copyRich(elemPath(sid, a), elemPath(ns.id, e.id))
                        if (el.kind === 'group')
                                groupItems(sid, a).forEach((q) => {
                                        const cid = uid('e')
                                        ai[itemPath(ns.id, e.id, cid)] = { ...q, id: cid }
                                        copyRich(itemPath(sid, a, q.id), itemPath(ns.id, e.id, cid))
                                })
                        ai.selected = `${ns.id}:${e.id}`
                        out = { ...e, key: `${ns.id}:${e.id}` }
                })
                return out
        }
        const removeElement = ({ id }: { id?: string } = {}): string => {
                const key = id ?? ai.selected
                const [sid, a, b] = key.split(':')
                if (!a) return s.removeSection({ id: sid })
                ai.tx(() => {
                        if (b) {
                                delete ai[itemPath(sid, a, b)]
                                groupItems(sid, a).forEach((q, i) => (ai[itemPath(sid, a, q.id)] = { ...q, pos: i }))
                                s.unwrapGroup(sid, a)
                                return
                        }
                        dropSubtree(elemPath(sid, a))
                        elements(sid).forEach((q, i) => (ai[elemPath(sid, q.id)] = { ...q, pos: i }))
                })
                ai.tx(() => (ai.selected === key && (ai.selected = ''), (ai.formatMenu = ''), touch()))
                if (section(sid)?.kind === 'grid' && elements(sid).length === 0) s.removeSection({ id: sid })
                return `removed ${key}`
        }
        const moveElement = ({ id, container, before }: { id?: string; container?: string; before?: string }): string => {
                const key = id ?? ai.selected
                const [sid, a, b] = key.split(':')
                if (!a) return 'not an item'
                const src = b ? `${sid}:${a}` : sid
                const dst = container ?? src
                const [dsid, dgid] = dst.split(':')
                const srcPath = b ? itemPath(sid, a, b) : elemPath(sid, a)
                const el = ai[srcPath]
                if (!el) return `not found: ${key}`
                const merging = el.kind === 'group' && !!dgid
                const away = !b && dst !== sid
                const srcPlaces = away ? flow(elements(sid)) : []
                const readDst = () => (dgid ? groupItems(dsid, dgid) : elements(dsid))
                const writeDst = (q: any) => (dgid ? (ai[itemPath(dsid, dgid, q.id)] = q) : (ai[elemPath(dsid, q.id)] = q))
                ai.tx(() => {
                        const kids = el.kind === 'group' && !b ? groupItems(sid, a) : []
                        const sub = grabRich(srcPath)
                        dropSubtree(srcPath)
                        if (b) groupItems(sid, a).forEach((q, i) => (ai[itemPath(sid, a, q.id)] = { ...q, pos: i }))
                        if (away) settle(sid, srcPlaces)
                        if (!b && !away) elements(sid).forEach((q, i) => (ai[elemPath(sid, q.id)] = { ...q, pos: i }))
                        const rest = readDst().filter((q) => q.id !== el.id)
                        const at = before ? rest.findIndex((q) => q.id === before) : rest.length
                        const pos = at < 0 ? rest.length : at
                        const count = merging ? kids.length : 1
                        rest.forEach((q, i) => writeDst({ ...q, pos: i < pos ? i : i + count }))
                        if (merging) kids.forEach((q, i) => (ai[itemPath(dsid, dgid, q.id)] = { ...q, pos: pos + i }))
                        if (!merging) (writeDst({ ...el, pos }), kids.forEach((q) => (ai[itemPath(dsid, el.id, q.id)] = q)))
                        putRich(merging ? elemPath(dsid, dgid) : dgid ? itemPath(dsid, dgid, el.id) : elemPath(dsid, el.id), sub)
                        ai.active = dsid
                        if (ai.selected === key) ai.selected = merging ? `${dsid}:${dgid}` : dgid ? `${dsid}:${dgid}:${el.id}` : `${dsid}:${el.id}`
                        if (b && src !== dst) s.unwrapGroup(sid, a)
                        touch()
                })
                s.dropEmpty(sid, dsid)
                return merging ? `merged ${key} into ${dst}` : `moved ${key} -> ${dst}`
        }
        return { copyElement, removeElement, moveElement }
}
