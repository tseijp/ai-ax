import { edgeLine } from '@ai-ax/client-ui-slide-share'
import type { Kid, Nest, Probe, Scene } from '@ai-ax/client-ui-slide-share'

export const freeOf = (nest: Nest): Kid[] => nest.kids.filter((kid) => !kid.isHolder)

export const slotOf = (kids: Kid[], y: number): number => {
        const at = kids.findIndex((kid) => y < kid.rect.top + kid.rect.height / 2)
        return at < 0 ? kids.length : at
}

export const listSpot = (nest: Nest, y: number): Probe => {
        const kids = freeOf(nest)
        const index = slotOf(kids, y)
        const prev = kids[index - 1]?.rect
        const next = kids[index]?.rect
        const at = prev && next ? (prev.bottom + next.top) / 2 : prev ? prev.bottom + 3 : next ? next.top - 3 : nest.rect.top + nest.rect.height / 2
        const isInside = kids.length === 0 || (index > 0 && index < kids.length)
        return { spot: { kind: 'into', container: nest.key, before: kids[index]?.id ?? '' }, marks: isInside ? [[nest.key, 'in']] : [], line: kids.length ? { left: nest.rect.left + 8, top: at - 3, width: nest.rect.width - 16, height: 6 } : undefined }
}

export const edgeSpot = ({ sec, y }: Scene): Probe => {
        const isTop = y < sec!.rect.top + sec!.rect.height / 2
        return { spot: { kind: 'section', before: isTop ? sec!.id : sec!.next }, marks: [], line: edgeLine(sec!.rect, isTop ? 'top' : 'bottom') }
}

export const edgeOf = ({ root, sec, y }: Scene): string => {
        const tops = root!.kids.map((kid) => kid.rect.top)
        const bottoms = root!.kids.map((kid) => kid.rect.bottom)
        if (sec && y < (root!.rect.top + Math.min(root!.metrics.top, ...tops)) / 2 && tops.length === 0) return 'top'
        if (sec && tops.length > 0 && y < (root!.rect.top + Math.min(...tops)) / 2) return 'top'
        if (sec && bottoms.length > 0 && y > (root!.rect.bottom + Math.max(...bottoms)) / 2) return 'bottom'
        if (sec && bottoms.length === 0 && y > (root!.rect.bottom + root!.metrics.top + root!.metrics.height) / 2) return 'bottom'
        return ''
}
