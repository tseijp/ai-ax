import { TRACKS, flow, itemPath, itemsOf, kidPath, kidsOf, sectionsOf } from '@ai-ax/share'
import { codesOf, draftOf, dropped, failed, inserted, nextId, opened, prune, renumbered, settle, slotOf, squeeze, unwrap } from '@ai-ax/server-ui-compiler-plan-share'
import type { Code, Placement, Tree } from '@ai-ax/share'
import type { Op } from '@ai-ax/server-ui-share'
import type { Draft } from '@ai-ax/server-ui-compiler-plan-share'

interface Held {
        sid: string
        a: string
        b: string
        item: any
        kids: any[]
        places: Placement[]
}

const _clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, Math.round(value)))

const _spanAt = (places: Placement[], id: string) => places.find((place) => place.id === id)?.span

const _held = (draft: Draft, page: string, key: string): Held | null => {
        const [sid, a, b = ''] = key.split(':')
        const item = a ? draft[b ? kidPath(page, sid, a, b) : itemPath(page, sid, a)] : null
        if (!item) return null
        return { sid, a, b, item, kids: item.kind === 'group' && !b ? kidsOf(draft, page, sid, a) : [], places: flow(itemsOf(draft, page, sid)) }
}

const _lifted = (draft: Draft, page: string, { sid, a, b }: Held, places: Placement[] | null) => {
        dropped(draft, b ? kidPath(page, sid, a, b) : itemPath(page, sid, a))
        if (b) renumbered(draft, kidsOf(draft, page, sid, a), (found) => kidPath(page, sid, a, found))
        if (!b && places) settle(draft, page, sid, places)
        if (!b && !places) renumbered(draft, itemsOf(draft, page, sid), (found) => itemPath(page, sid, found))
}

const _tidied = (draft: Draft, page: string, { sid, a, b }: Held, to: string, isOut: boolean) => {
        if (b && isOut) unwrap(draft, page, sid, a)
        if (sid !== to) prune(draft, page, sid)
}

const _pushed = (draft: Draft, page: string, sid: string, gid: string, from: number, edge: number) => {
        let cursor = from
        const lefts = itemsOf(draft, page, sid).filter((found) => found.id !== gid && found.start !== undefined && found.start < edge)
        for (const found of lefts.sort((p, q) => q.start - p.start)) {
                if (found.start + (found.span ?? 1) <= cursor) continue
                cursor = Math.max(0, cursor - (found.span ?? 1))
                draft[itemPath(page, sid, found.id)] = { ...found, start: cursor }
        }
}

export const move: Record<string, (op: Op, tree: Tree) => Code[]> = {
        'item.move': ({ page, id: key, container, before: next }, tree) => {
                const before = draftOf(tree, page)
                const draft = { ...before }
                const held = _held(draft, page, key)
                if (!held) return failed(`not found: ${key}`)
                const { sid, a, b, item, kids, places } = held
                const from = b ? `${sid}:${a}` : sid
                const [to, group] = (container || from).split(':')
                const isMerging = item.kind === 'group' && !!group
                const pathOf = (found: string) => (group ? kidPath(page, to, group, found) : itemPath(page, to, found))
                _lifted(draft, page, held, !b && (container || from) !== sid ? places : null)
                const rest = (group ? kidsOf(draft, page, to, group) : itemsOf(draft, page, to)).filter((found) => found.id !== item.id)
                const at = slotOf(rest, next, false)
                renumbered(draft, [...rest.slice(0, at), ...(isMerging ? kids : [item]), ...rest.slice(at)], pathOf)
                if (!isMerging) kids.forEach((kid) => (draft[kidPath(page, to, item.id, kid.id)] = kid))
                _tidied(draft, page, held, to, from !== (container || from))
                return codesOf(before, draft, { key: isMerging ? `${to}:${group}` : group ? `${to}:${group}:${item.id}` : `${to}:${item.id}`, section: to })
        },
        'item.wrap': ({ page, id: key, target, side }, tree) => {
                const before = draftOf(tree, page)
                const draft = { ...before }
                const held = _held(draft, page, key)
                const [to, eid] = target.split(':')
                if (!held || key === target || !draft[itemPath(page, to, eid)]) return failed(`cannot wrap: ${key} -> ${target}`)
                if (draft[itemPath(page, to, eid)].kind === 'group') return failed('target is already a group')
                const { sid, a, b, item, kids, places } = held
                const far = sid === to ? places : flow(itemsOf(draft, page, to))
                const span = Math.min(TRACKS, Math.max((b ? item.span : undefined) ?? _spanAt(places, a) ?? 1, _spanAt(far, eid) ?? 1))
                const place = far.find((found) => found.id === eid)
                const gid = nextId(draft, 'e')
                _lifted(draft, page, held, places)
                const kept = draft[itemPath(page, to, eid)]
                const start = place ? Math.min(place.start, TRACKS - span) : -1
                dropped(draft, itemPath(page, to, eid))
                draft[itemPath(page, to, gid)] = { id: gid, pos: kept.pos, kind: 'group', span, ...(place ? { start } : {}) }
                renumbered(draft, side === 'top' ? [...(item.kind === 'group' ? kids : [item]), kept] : [kept, ...(item.kind === 'group' ? kids : [item])], (found) => kidPath(page, to, gid, found))
                if (place && start < place.start) _pushed(draft, page, to, gid, start, place.start)
                if (b) unwrap(draft, page, sid, a)
                squeeze(draft, page, to)
                _tidied(draft, page, held, to, false)
                return codesOf(before, draft, { key: item.kind === 'group' ? `${to}:${gid}` : `${to}:${gid}:${item.id}`, section: to })
        },
        'item.eject': ({ page, id: key, before: next }, tree) => {
                const before = draftOf(tree, page)
                const draft = { ...before }
                const held = _held(draft, page, key)
                if (!held) return failed(`not found: ${key}`)
                _lifted(draft, page, held, held.places)
                const to = opened(draft, page, slotOf(sectionsOf(draft, page), next, false))
                draft[itemPath(page, to, held.item.id)] = { ...held.item, pos: 0 }
                held.kids.forEach((kid) => (draft[kidPath(page, to, held.item.id, kid.id)] = kid))
                _tidied(draft, page, held, to, true)
                return codesOf(before, draft, { key: `${to}:${held.item.id}`, section: to })
        },
        'item.place': ({ page, id: key, container, before: next, start, span, height, others, items }, tree) => {
                const before = draftOf(tree, page)
                const draft = { ...before }
                const held = _held(draft, page, key)
                if (!held) return failed(`not found: ${key}`)
                const { sid, b, item, kids, places } = held
                const to = (container || sid).split(':')[0]
                const origin = sid === to && !b ? places : null
                _lifted(draft, page, held, sid !== to ? places : null)
                const rest = itemsOf(draft, page, to)
                const base = origin ?? flow(rest)
                const fixed = new Map<string, any>(others.map((other: any) => [other.id, other]))
                const frozen = new Map<string, number>(items.map((kid: any) => [kid.id, kid.span]))
                const isFree = start < 0
                const mine = span > 0 ? _clamp(span, 1, TRACKS) : (origin?.find((found) => found.id === item.id)?.span ?? item.span)
                const { width, start: old, ...kept } = item
                const moved = { ...kept, ...(mine !== undefined ? { span: mine } : width === undefined ? {} : { width }), ...(height > 0 ? { height } : {}), ...(isFree ? {} : { start: _clamp(start, 0, TRACKS - 1) }) }
                const placed = rest.map(({ start: at, ...found }) => {
                        const place = base.find((seen) => seen.id === found.id)
                        return { ...found, span: fixed.get(found.id)?.span ?? place?.span ?? 1, ...(isFree ? {} : { start: fixed.get(found.id)?.start ?? place?.start ?? 0 }) }
                })
                const at = isFree ? slotOf(placed, next, false) : placed.findIndex((found: any) => found.start >= moved.start)
                renumbered(draft, inserted(placed, moved, at < 0 ? placed.length : at), (found) => itemPath(page, to, found))
                kids.forEach((kid) => (draft[kidPath(page, to, item.id, kid.id)] = frozen.has(kid.id) ? { ...kid, span: _clamp(frozen.get(kid.id)!, 1, TRACKS) } : kid))
                squeeze(draft, page, to)
                _tidied(draft, page, held, to, true)
                return codesOf(before, draft, { key: `${to}:${item.id}`, section: to })
        },
}
