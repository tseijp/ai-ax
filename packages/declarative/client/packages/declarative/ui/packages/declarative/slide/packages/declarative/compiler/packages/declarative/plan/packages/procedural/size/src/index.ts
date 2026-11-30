import { endAt, lineAt, xOf } from '@ai-ax/client-ui-slide-share'
import type { Hint, Reach, Sized } from '@ai-ax/client-ui-slide-share'

const _STEP = 8

const _LOW = 40

const _clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

const _wider = ({ metrics, start, end, group, items, ranges }: Reach, x: number): Sized => {
        const edge = (group ?? { end }).end
        const near = ranges.filter((range) => range.start >= edge).sort((a, b) => a.start - b.start)[0]
        const to = _clamp(endAt(metrics, x), start + 1, Math.min(metrics.tracks, near ? near.end - 1 : metrics.tracks))
        const grown = group && to > group.end ? { id: group.id, start: group.start, span: to - group.start } : undefined
        return { start, span: to - start, others: near && to > near.start ? [{ id: near.id, start: to, span: near.end - to }] : [], group: grown, items: grown ? items : undefined }
}

const _lefter = ({ metrics, start, end, group, items, ranges }: Reach, x: number): Sized => {
        const edge = (group ?? { start }).start
        const near = ranges.filter((range) => range.end <= edge).sort((a, b) => b.end - a.end)[0]
        const from = _clamp(lineAt(metrics, x), Math.max(0, near ? near.start + 1 : 0), end - 1)
        const grown = group && from < group.start ? { id: group.id, start: from, span: group.end - from } : undefined
        return { start: from, span: end - from, others: near && from < near.end ? [{ id: near.id, start: near.start, span: from - near.start }] : [], group: grown, items: grown ? items : undefined }
}

export const snapHeight = (raw: number): number => Math.max(_LOW, Math.round(raw / _STEP) * _STEP)

export const sizedOf = (reach: Reach | null, edge: number, x: number): Sized => {
        if (!reach || edge === 0) return {}
        return edge > 0 ? _wider(reach, x) : _lefter(reach, x)
}

export const hintsOf = (reach: Reach, edge: number, sized: Sized): [hints: Hint[], snap: number] => {
        const tall = (rect?: { top: number; height: number }) => (reach.group && rect ? { top: rect.top, height: rect.height } : {})
        const own: Hint = { start: sized.start!, span: sized.span!, ...tall(reach.rect) }
        const pushed: Hint[] = (sized.others ?? []).map((other) => ({ start: other.start, span: other.span, isPush: true, ...tall(reach.ranges.find((range) => range.id === other.id)?.rect) }))
        const grown: Hint[] = sized.group ? [{ start: sized.group.start, span: sized.group.span, isPush: true, ...tall(reach.group!.rect) }] : []
        return [[own, ...grown, ...pushed], edge > 0 ? xOf(reach.metrics, sized.start! + sized.span!) - reach.metrics.gap : xOf(reach.metrics, sized.start!)]
}
