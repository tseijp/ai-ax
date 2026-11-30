import { call, emit, state } from '@ai-ax/client-share'
import { AREA, KEY, localOf } from '@ai-ax/client-ui-slide-share'
import { itemSpot, sectionSpot } from '@ai-ax/client-ui-slide-compiler-plan-spot'
import { hintsOf, sizedOf, snapHeight } from '@ai-ax/client-ui-slide-compiler-plan-size'
import type { Code } from '@ai-ax/share'
import type { Event, Local, Probe, Sized } from '@ai-ax/client-ui-slide-share'

type Snap = Record<string, any>

const _LANDED: [string, string] = [AREA, 'landed']

const _REST: Code[] = [emit('rest')]

const _put = (snap: Snap, next: Partial<Local>): Code => state({ [KEY]: { ...localOf(snap), ...next } }, true)

const _named = (snap: Snap, name: string, input: object): Code[] => (localOf(snap).calls[name] ? [call(localOf(snap).calls[name], input, _LANDED)] : _REST)

const _shown = (snap: Snap, probe: Probe): Code[] => [_put(snap, { spot: probe.spot }), emit('guide', { grid: probe.grid ?? null, hints: probe.hints ?? [], line: probe.line ?? null, marks: probe.marks, snap: probe.snap ?? null })]

const _DROPS: Record<string, (snap: Snap, page: string, id: string, spot: any) => Code[]> = {
        place: (snap, page, id, { container, start, span, others }) => _named(snap, 'place', { page, id, container, start, span, others }),
        into: (snap, page, id, { container, before }) => _named(snap, container.includes(':') ? 'move' : 'place', { page, id, container, before }),
        wrap: (snap, page, id, { target, side }) => _named(snap, 'wrap', { page, id, target, side }),
        section: (snap, page, id, { before }) => _named(snap, 'eject', { page, id, before }),
}

const _sized = (snap: Snap, page: string, id: string, { start, span, height, group, others, items }: Sized): Code[] => {
        const [sid, gid, kid] = id.split(':')
        const tall = height === undefined ? {} : { height }
        const wide = span === undefined ? {} : { span }
        if (kid && group) return [..._named(snap, 'patch', { page, id, patch: { ...wide, ...tall } }), ..._named(snap, 'place', { page, id: `${sid}:${gid}`, start: group.start, span: group.span, others, items })]
        if (kid) return _named(snap, 'patch', { page, id, patch: { ...wide, ...tall } })
        if (span !== undefined) return _named(snap, 'place', { page, id, start, span, others, ...tall })
        return height === undefined ? _REST : _named(snap, 'patch', { page, id, patch: tall })
}

const _PLANS: Record<string, (event: Event, snap: Snap) => Code[]> = {
        boot: ({ calls = {} }, snap) => [_put(snap, { calls }), emit('mount')],
        lens: ({ isRotated }) => [emit('lens', !!isRotated)],
        select: ({ id, page, isKept }, snap) => [state({ selected: id, ...(id === '' ? {} : { active: id.split(':')[0] }), ...(page ? { page } : {}) }), ...(isKept ? [emit('rest'), emit('guide', null)] : [])],
        active: ({ id, page }, snap) => (snap.active === id && snap.page === page ? [] : [state({ active: id, page })]),
        grab: ({ id, page }, snap) => [state({ selected: id, active: id.split(':')[0], page }), _put(snap, { spot: null })],
        hover: ({ scene, isSection }, snap) => _shown(snap, isSection ? sectionSpot(scene) : itemSpot(scene)),
        drop: ({ id, page, isSection }, snap) => {
                const { spot } = localOf(snap)
                const moved = !spot ? _REST : !isSection ? _DROPS[spot.kind](snap, page, id, spot) : spot.kind === 'section' ? _named(snap, 'section', { page, id, before: spot.before }) : _REST
                return [_put(snap, { spot: null }), emit('guide', null), ...moved]
        },
        stretch: ({ id, edge, x, tall, reach, isVertical }, snap) => {
                const wide = sizedOf(reach, edge, x)
                const sized: Sized = isVertical ? { ...wide, height: snapHeight(tall) } : wide
                const [hints, at] = reach && edge !== 0 ? hintsOf(reach, edge, wide) : [[], null]
                return [_put(snap, { sized, ghost: isVertical ? { id, height: sized.height! } : null }), emit('guide', { grid: reach && edge !== 0 ? reach.metrics : null, hints, line: null, marks: [], snap: at })]
        },
        stretched: ({ id, page }, snap) => [_put(snap, { sized: null }), emit('guide', null), ...(localOf(snap).sized ? _sized(snap, page, id, localOf(snap).sized!) : _REST)],
        landed: (_, snap) => [_put(snap, { ghost: null }), emit('rest')],
}

export const plan = (event: Event | null, snap: Snap): Code[] => {
        if (!event || !Object.hasOwn(_PLANS, event.type)) return []
        return _PLANS[event.type](event, snap)
}

export const types = Object.keys(_PLANS)
