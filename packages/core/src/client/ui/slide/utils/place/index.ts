import { TRACKS } from '../../const'
import type { Model } from '../../model'
import type { Sections } from '../sections'
import type { Placement } from '../layout'
export interface Place {
        id?: string
        container?: string
        before?: string
        start?: number
        span?: number
        height?: number
        others?: { id: string; start: number; span?: number }[]
        items?: { id: string; span: number }[]
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)))
export const createPlace = (m: Model, s: Sections, deps: { flow: (els: any[]) => Placement[] }) => {
        const { flow } = deps
        const { ai, section, sections, sectionPath, element, elements, elemPath, groupItems, itemPath, grabRich, putRich, dropSubtree, settle, squeeze, touch, uid } = m
        const wrapElement = ({ id, target: to, side }: { id?: string; target: string; side: 'top' | 'bottom' }): string => {
                const key = id ?? ai.selected
                const [sid, a, b] = key.split(':')
                const [tsid, teid] = to.split(':')
                if (!a || key === to) return `cannot wrap: ${key} -> ${to}`
                const srcPath = b ? itemPath(sid, a, b) : elemPath(sid, a)
                const el = ai[srcPath]
                const tEl = element(tsid, teid)
                if (!el || !tEl) return `not found: ${key} or ${to}`
                if (tEl.kind === 'group') return 'target is already a group'
                const srcPlaces = flow(elements(sid))
                const dstPlaces = sid === tsid ? srcPlaces : flow(elements(tsid))
                const spanAt = (places: { id: string; span: number }[], e: string) => places.find((p) => p.id === e)?.span
                const dragSpan = (b ? el.span : undefined) ?? spanAt(srcPlaces, a) ?? 1
                const span = Math.min(TRACKS, Math.max(dragSpan, spanAt(dstPlaces, teid) ?? 1))
                const gid = uid('e')
                ai.tx(() => {
                        const dragKids = el.kind === 'group' && !b ? groupItems(sid, a) : []
                        const sub = grabRich(srcPath)
                        dropSubtree(srcPath)
                        if (b) groupItems(sid, a).forEach((q, i) => (ai[itemPath(sid, a, q.id)] = { ...q, pos: i }))
                        if (!b) settle(sid, srcPlaces)
                        const t2 = element(tsid, teid)!
                        const tSub = grabRich(elemPath(tsid, teid))
                        dropSubtree(elemPath(tsid, teid))
                        const g: any = { id: gid, pos: t2.pos, kind: 'group', span }
                        const tp = dstPlaces.find((p) => p.id === teid)
                        if (tp) g.start = Math.min(tp.start, TRACKS - span)
                        ai[elemPath(tsid, gid)] = g
                        const moved = el.kind === 'group' ? dragKids : [el]
                        const list = side === 'top' ? [...moved, t2] : [t2, ...moved]
                        list.forEach((q, i) => (ai[itemPath(tsid, gid, q.id)] = { ...q, pos: i }))
                        putRich(el.kind === 'group' ? elemPath(tsid, gid) : itemPath(tsid, gid, el.id), sub)
                        putRich(itemPath(tsid, gid, teid), tSub)
                        if (tp && g.start < tp.start) {
                                let cur = g.start
                                const lefts = elements(tsid).filter((q) => q.id !== gid && q.start !== undefined && q.start < tp.start)
                                lefts.sort((p, q) => (q.start ?? 0) - (p.start ?? 0)).forEach((q) => {
                                        if ((q.start ?? 0) + (q.span ?? 1) <= cur) return
                                        const start = Math.max(0, cur - (q.span ?? 1))
                                        ai[elemPath(tsid, q.id)] = { ...q, start }
                                        cur = start
                                })
                        }
                        ai.active = tsid
                        if (ai.selected === key) ai.selected = el.kind === 'group' ? `${tsid}:${gid}` : `${tsid}:${gid}:${el.id}`
                        if (b) s.unwrapGroup(sid, a)
                        squeeze(tsid)
                        touch()
                })
                s.dropEmpty(sid, tsid)
                return `wrapped ${to} into group ${gid} with ${key} (${side})`
        }
        const ejectElement = ({ id, before }: { id?: string; before?: string } = {}): string => {
                const key = id ?? ai.selected
                const [sid, a, b] = key.split(':')
                if (!a) return 'not an item'
                const srcPath = b ? itemPath(sid, a, b) : elemPath(sid, a)
                const el = ai[srcPath]
                if (!el) return `not found: ${key}`
                const srcPlaces = b ? [] : flow(elements(sid))
                const nsid = uid('s')
                ai.tx(() => {
                        const kids = el.kind === 'group' && !b ? groupItems(sid, a) : []
                        const sub = grabRich(srcPath)
                        dropSubtree(srcPath)
                        if (b) groupItems(sid, a).forEach((q, i) => (ai[itemPath(sid, a, q.id)] = { ...q, pos: i }))
                        if (!b) settle(sid, srcPlaces)
                        const list = sections()
                        const at = before ? list.findIndex((q) => q.id === before) : list.length
                        const pos = at < 0 ? list.length : at
                        list.filter((q) => q.pos >= pos).forEach((q) => (ai[sectionPath(q.id)] = { ...q, pos: q.pos + 1 }))
                        ai[sectionPath(nsid)] = { id: nsid, pos, kind: 'grid', cols: 1, style: 'スタイル 1' }
                        ai[elemPath(nsid, el.id)] = { ...el, pos: 0 }
                        kids.forEach((q) => (ai[itemPath(nsid, el.id, q.id)] = q))
                        putRich(elemPath(nsid, el.id), sub)
                        ai.active = nsid
                        if (ai.selected === key) ai.selected = `${nsid}:${el.id}`
                        if (b) s.unwrapGroup(sid, a)
                        touch()
                })
                if (section(sid)?.kind === 'grid' && elements(sid).length === 0) s.removeSection({ id: sid })
                return `ejected ${key} -> new section ${nsid}`
        }
        const placeElement = ({ id, container, before, start, span, height, others, items }: Place): string => {
                const key = id ?? ai.selected
                const [sid, a, b] = key.split(':')
                if (!a) return 'not an item'
                const dsid = (container ?? sid).split(':')[0]
                const srcPath = b ? itemPath(sid, a, b) : elemPath(sid, a)
                const el = ai[srcPath]
                if (!el) return `not found: ${key}`
                ai.tx(() => {
                        const kids = el.kind === 'group' && !b ? groupItems(sid, a) : []
                        const origin = sid === dsid && !b ? flow(elements(sid)) : null
                        const away = sid !== dsid && !b ? flow(elements(sid)) : null
                        const sub = grabRich(srcPath)
                        dropSubtree(srcPath)
                        if (b) groupItems(sid, a).forEach((q, i) => (ai[itemPath(sid, a, q.id)] = { ...q, pos: i }))
                        if (away) settle(sid, away)
                        if (!b && !away) elements(sid).forEach((q, i) => (ai[elemPath(sid, q.id)] = { ...q, pos: i }))
                        const rest = elements(dsid)
                        const fixed = new Map((others ?? []).map((o) => [o.id, o]))
                        const base = origin ?? flow(rest)
                        const placed = rest.map((q) => {
                                const p = base.find((w) => w.id === q.id)
                                const f = fixed.get(q.id)
                                return { ...q, start: f?.start ?? p?.start ?? 0, span: f?.span ?? p?.span ?? 1 }
                        }) as any[]
                        const moved: any = { ...el }
                        const mine = origin?.find((w) => w.id === el.id)
                        if (span === undefined && mine) moved.span = mine.span
                        if (span !== undefined) moved.span = clamp(span, 1, TRACKS)
                        if (moved.span !== undefined) delete moved.width
                        if (height !== undefined) moved.height = height
                        if (start !== undefined) moved.start = clamp(start, 0, TRACKS - 1)
                        if (start === undefined) (delete moved.start, placed.forEach((q) => delete q.start))
                        const at = start !== undefined ? placed.findIndex((q) => q.start >= moved.start) : before ? placed.findIndex((q) => q.id === before) : -1
                        const idx = at < 0 ? placed.length : at
                        const seq = [...placed.slice(0, idx), moved, ...placed.slice(idx)]
                        seq.forEach((q, i) => (ai[elemPath(dsid, q.id)] = { ...q, pos: i }))
                        const frozen = new Map((items ?? []).map((o) => [o.id, o.span]))
                        kids.forEach((q) => (ai[itemPath(dsid, el.id, q.id)] = frozen.has(q.id) ? { ...q, span: clamp(frozen.get(q.id)!, 1, TRACKS) } : q))
                        putRich(elemPath(dsid, el.id), sub)
                        squeeze(dsid)
                        ai.active = dsid
                        if (ai.selected === key) ai.selected = `${dsid}:${el.id}`
                        if (b) s.unwrapGroup(sid, a)
                        touch()
                })
                s.dropEmpty(sid, dsid)
                return `placed ${key} -> ${dsid} [${start ?? 'flow'}, ${span ?? 'keep'}]`
        }
        return { wrapElement, ejectElement, placeElement }
}
