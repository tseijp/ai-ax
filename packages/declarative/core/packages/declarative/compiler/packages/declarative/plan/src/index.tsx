import { ins } from '@ai-ax/share'
import { OPS } from '@ai-ax/core-share'
import { hopsOf, sideOf } from '@ai-ax/core-compiler-plan-side'
import type { Code } from '@ai-ax/share'

const _SIDES: Record<string, (p4: any, sides: Record<string, string>) => number> = {
        say: () => 0,
        set: () => 0,
        del: () => 0,
        wipe: () => 0,
        dev: ([name], sides) => sideOf(sides, name),
        unless: () => 0,
        dump: () => 0,
        load: () => 0,
}

export const plan = (codes: Code[], sides: Record<string, string>): Code[] => codes.map(([op, p1, p2, p3, p4]) => ins(op, p4, p1, p2, p3, _SIDES[OPS[op]](p4, sides)))

export const hops = (codes: Code[]) => hopsOf(codes.map((code) => code[5]))
