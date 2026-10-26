import { aboveIs, aboveIsGroup, aboveIsOwn, anyCase, asRow, belowIs, belowIsGroup, belowIsOwn, dragsGroup, intoAboveTail, intoBelowHead, intoOver, intoSection, overEdge, overGroup, wrapAbove, wrapBelow } from './utils'
import type { MobileCtx } from './utils'
import type { Probe } from '../guide/types'
export interface MobileRule {
        when: (c: MobileCtx) => boolean
        then: (c: MobileCtx) => Probe
}
export const rules: MobileRule[] = [
        { when: overEdge, then: intoSection },
        { when: dragsGroup, then: asRow },
        { when: overGroup, then: intoOver },
        { when: aboveIsOwn, then: intoAboveTail },
        { when: belowIsOwn, then: intoBelowHead },
        { when: aboveIsGroup, then: intoAboveTail },
        { when: aboveIs, then: wrapAbove },
        { when: belowIsGroup, then: intoBelowHead },
        { when: belowIs, then: wrapBelow },
        { when: anyCase, then: asRow },
]
export const mobileSpot = (c: MobileCtx): Probe => rules.find((r) => r.when(c))!.then(c)
