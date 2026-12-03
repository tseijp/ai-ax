import { TRACKS, compress } from '@ai-ax/share'
import { colAt, edgeLine, spanOfWidth, startOfRect } from '@ai-ax/client-ui-slide-share'
import { edgeOf, listSpot } from './list.ts'
import type { Hint, Kid, Probe, Scene } from '@ai-ax/client-ui-slide-share'

interface Lane extends Kid {
        start: number
        span: number
}

interface Put {
        lane: Lane
        start: number
        span: number
}

const _sum = (lanes: { span: number }[]) => lanes.reduce((total, lane) => total + lane.span, 0)

const _stack = (scene: Scene, target: Kid, side: 'top' | 'bottom'): Probe => {
        if (!target.inner) return { spot: { kind: 'wrap', target: `${scene.root!.key}:${target.id}`, side }, marks: [], grid: scene.root!.metrics, line: edgeLine(target.rect, side) }
        return { ...listSpot(target.inner, side === 'top' ? -Infinity : Infinity), grid: scene.root!.metrics }
}

const _beside = (scene: Scene, lanes: Lane[]): Probe | null => {
        const { x, y } = scene
        const gaps = lanes.filter(({ rect }) => y >= rect.top && y <= rect.bottom).map(({ rect }) => (x < rect.left ? rect.left - x : x > rect.right ? x - rect.right : 0))
        const near = gaps.length ? Math.min(...gaps) : Infinity
        const over = lanes.find(({ rect }) => x >= rect.left && x <= rect.right && y > rect.bottom)
        const under = lanes.find(({ rect }) => x >= rect.left && x <= rect.right && y < rect.top)
        if (over && y - over.rect.bottom <= near) return _stack(scene, over, 'bottom')
        if (under && under.rect.top - y <= near) return _stack(scene, under, 'top')
        return null
}

const _roomy = (scene: Scene, lefts: Lane[], rights: Lane[], span: number): [mine: number, puts: Put[]] => {
        const m = scene.root!.metrics
        const want = Math.max(0, Math.min(m.tracks - span, colAt(m, scene.x) - Math.floor(span / 2)))
        const mine = Math.max(_sum(lefts), Math.min(want, m.tracks - span - _sum(rights)))
        const puts: Put[] = []
        rights.reduce((cursor, lane) => (puts.push({ lane, start: Math.max(lane.start, cursor), span: lane.span }), Math.max(lane.start, cursor) + lane.span), mine + span)
        ;[...lefts].reverse().reduce((cursor, lane) => (puts.push({ lane, start: Math.min(lane.start + lane.span, cursor) - lane.span, span: lane.span }), Math.min(lane.start + lane.span, cursor) - lane.span), mine)
        return [mine, puts]
}

const _tight = (lefts: Lane[], rights: Lane[], span: number): [mine: number, wide: number, puts: Put[]] => {
        const spans = compress([...lefts.map((lane) => lane.span), span, ...rights.map((lane) => lane.span)])
        const starts = spans.map((_, at) => spans.slice(0, at).reduce((total, found) => total + found, 0))
        const puts = [...lefts, null, ...rights].map((lane, at) => ({ lane: lane!, start: starts[at], span: spans[at] })).filter((put) => !!put.lane)
        return [starts[lefts.length], spans[lefts.length], puts]
}

export const gridSpot = (scene: Scene, isFlat = false): Probe => {
        const { x, y } = scene
        const root = scene.root!
        const m = root.metrics
        const lanes: Lane[] = root.kids.map((kid) => ({ ...kid, start: startOfRect(m, kid.rect.left), span: spanOfWidth(m, kid.rect.width) }))
        const edge = isFlat ? '' : edgeOf(scene)
        const at = lanes.find(({ rect, isHolder }) => !isHolder && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom)
        const dx = at ? (x - (at.rect.left + at.rect.right) / 2) / at.rect.width : 0
        const dy = at ? (y - (at.rect.top + at.rect.bottom) / 2) / at.rect.height : 0
        const beside = at || isFlat ? null : _beside(scene, lanes)
        if (lanes.length + 1 > TRACKS) return { spot: null, marks: [] }
        if (edge) return { spot: { kind: 'section', before: edge === 'top' ? root.key : scene.sec!.next }, marks: [], grid: m, line: edgeLine(scene.sec!.rect, edge) }
        if (at && !isFlat && Math.abs(dy) > Math.abs(dx)) return _stack(scene, at, dy < 0 ? 'top' : 'bottom')
        if (beside) return beside
        const span = spanOfWidth(m, scene.box.width)
        const lefts = lanes.filter(({ rect }) => (rect.left + rect.right) / 2 < x).sort((a, b) => a.start - b.start)
        const rights = lanes.filter(({ rect }) => (rect.left + rect.right) / 2 >= x).sort((a, b) => a.start - b.start)
        const isRoomy = _sum(lanes) + span <= m.tracks
        const [mine, wide, puts] = isRoomy ? [_roomy(scene, lefts, rights, span)[0], span, _roomy(scene, lefts, rights, span)[1]] : _tight(lefts, rights, span)
        const changed = puts.filter((put) => put.start !== put.lane.start || put.span !== put.lane.span)
        const hints: Hint[] = [{ start: mine, span: wide }, ...changed.map((put) => ({ start: put.start, span: put.span, isPush: true }))]
        const last = lefts[lefts.length - 1]?.rect
        const first = rights[0]?.rect
        const left = last && first ? (last.right + first.left) / 2 : last ? last.right + m.gap / 2 : first ? first.left - m.gap / 2 : 0
        const line = changed.length && (last || first) ? { left: left - 3, top: Math.min(last?.top ?? Infinity, first?.top ?? Infinity), width: 6, height: Math.max(last?.height ?? 0, first?.height ?? 0) || m.height } : undefined
        return { spot: { kind: 'place', container: root.key, start: mine, span: wide, others: puts.map((put) => ({ id: put.lane.id, start: put.start, span: put.span })) }, marks: [], grid: m, hints, line }
}
